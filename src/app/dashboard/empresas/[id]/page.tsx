'use client';

import { StatCards } from '@/components/dashboard/stat-cards';
import { OverviewChart } from '@/components/dashboard/overview-chart';
import { Button } from '@/components/ui/button';
import { ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { useDoc, useCollection, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { doc, collection, query, where, Timestamp } from 'firebase/firestore';
import { Company, Novedad, Inspection } from '@/lib/definitions';
import { useMemo, use } from 'react';

function CompanyDashboard({ id }: { id: string }) {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const companyRef = useMemoFirebase(() => {
    if (!firestore || !id || !user) return null;
    return doc(firestore, 'empresas', id);
  }, [firestore, id, user]);
  const { data: company, isLoading: isLoadingCompany } = useDoc<Company>(companyRef);

  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const oneYearAgoTimestamp = Timestamp.fromDate(oneYearAgo);

  const novedadesQuery = useMemoFirebase(() => {
    if (!firestore || !id || !user) return null;
    const novedadesRef = collection(firestore, 'empresas', id, 'novedades');
    return query(novedadesRef, where('fecha', '>=', oneYearAgoTimestamp));
  }, [firestore, id, user]);

  const { data: novedades, isLoading: isLoadingNovedades } = useCollection<Novedad>(novedadesQuery);

  const inspectionsQuery = useMemoFirebase(() => {
    if (!firestore || !id || !user) return null;
    return collection(firestore, 'empresas', id, 'inspecciones');
  }, [firestore, id, user]);

  const { data: inspections, isLoading: isLoadingInspections } = useCollection<Inspection>(inspectionsQuery);

  const totalStats = useMemo(() => {
    if (!novedades) {
      return { accidents: 0, absenteeism: 0, disabilities: 0 };
    }
    return novedades.reduce(
      (acc, novedad) => {
        if (novedad.tipo === 'accidente') {
            acc.accidents += 1;
        } else if (novedad.tipo === 'ausentismo') {
            acc.absenteeism += novedad.diasAusencia || 0;
        } else if (novedad.tipo === 'incapacidad') {
            acc.disabilities += novedad.diasAusencia || 0;
        }
        return acc;
      },
      { accidents: 0, absenteeism: 0, disabilities: 0 }
    );
  }, [novedades]);

  const chartData = useMemo(() => {
    if (!novedades) return [];
    
    const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const monthlyData: { [key: string]: { month: string, accidents: number; absenteeism: number; disabilities: number; } } = {};

    novedades.forEach(novedad => {
      let eventDate: Date;
      if (novedad.fecha instanceof Timestamp) {
        eventDate = novedad.fecha.toDate();
      } else if (typeof novedad.fecha === 'string') {
        eventDate = new Date(novedad.fecha);
      } else {
        // Fallback for other potential types, though serverTimestamp should produce Timestamp
        eventDate = novedad.fecha;
      }
      
      if (eventDate && !isNaN(eventDate.getTime())) {
          const monthIndex = eventDate.getMonth();
          const year = eventDate.getFullYear();
          const key = `${year}-${monthIndex}`;

          if (!monthlyData[key]) {
              monthlyData[key] = {
                  month: `${monthNames[monthIndex]} ${year.toString().slice(-2)}`,
                  accidents: 0,
                  absenteeism: 0,
                  disabilities: 0
              };
          }

          if (novedad.tipo === 'accidente') {
              monthlyData[key].accidents += 1;
          } else if (novedad.tipo === 'ausentismo') {
              monthlyData[key].absenteeism += novedad.diasAusencia || 0;
          } else if (novedad.tipo === 'incapacidad') {
              monthlyData[key].disabilities += novedad.diasAusencia || 0;
          }
      }
    });

    return Object.values(monthlyData).sort((a, b) => {
        const [monthA, yearA] = a.month.split(' ');
        const [monthB, yearB] = b.month.split(' ');
        if (yearA !== yearB) return `20${yearA}`.localeCompare(`20${yearB}`);
        return monthNames.indexOf(monthA) - monthNames.indexOf(monthB);
    });

  }, [novedades]);


  if (isLoadingCompany || isUserLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">
          Dashboard: {company?.nombre || 'Cargando...'}
        </h1>
      </div>
      <div className="space-y-4">
        <StatCards
          totalAccidents={totalStats.accidents}
          totalAbsenteeism={totalStats.absenteeism}
          totalDisabilities={totalStats.disabilities}
          totalInspections={isLoadingInspections ? undefined : inspections?.length}
          isLoading={isLoadingNovedades || isLoadingInspections}
        />
        <div className="grid gap-4">
          <div className="lg:col-span-4">
            <OverviewChart data={chartData} isLoading={isLoadingNovedades} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CompanyDashboardPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <CompanyDashboard id={id} />;
}
