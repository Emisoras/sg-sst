'use client';

import { Button } from '@/components/ui/button';
import { OverviewChart } from '@/components/dashboard/overview-chart';
import { StatCards } from '@/components/dashboard/stat-cards';
import { ArrowRight, Loader2 } from 'lucide-react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { Company, Inspection, Novedad } from '@/lib/definitions';
import { collection, query, where, Timestamp, onSnapshot, Unsubscribe } from 'firebase/firestore';
import { useMemo, useState, useEffect } from 'react';

function GeneralDashboardContent() {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const companiesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'empresas');
  }, [firestore, user]);
  const { data: companies, isLoading: isLoadingCompanies } = useCollection<Company>(companiesQuery);

  const [allNovedades, setAllNovedades] = useState<Novedad[]>([]);
  const [allInspections, setAllInspections] = useState<Inspection[]>([]);
  const [isLoadingSubCollections, setIsLoadingSubCollections] = useState(true);

  useEffect(() => {
    if (!companies || !firestore) {
        if (!isLoadingCompanies) {
            setIsLoadingSubCollections(false);
        }
        return;
    };

    if (companies.length === 0) {
        setIsLoadingSubCollections(false);
        setAllNovedades([]);
        setAllInspections([]);
        return;
    }

    setIsLoadingSubCollections(true);
    const now = new Date();
    const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    const oneYearAgoTimestamp = Timestamp.fromDate(oneYearAgo);

    const unsubscribes: Unsubscribe[] = [];
    const novedadesPromises: Promise<Novedad[]>[] = [];
    const inspectionsPromises: Promise<Inspection[]>[] = [];

    const novedadesByCompany: { [companyId: string]: Novedad[] } = {};
    const inspectionsByCompany: { [companyId: string]: Inspection[] } = {};

    companies.forEach(company => {
      // Setup Novedades listeners
      const novedadesQuery = query(collection(firestore, 'empresas', company.id, 'novedades'), where('fecha', '>=', oneYearAgoTimestamp));
      const novedadesUnsubscribe = onSnapshot(novedadesQuery, (snapshot) => {
        novedadesByCompany[company.id] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Novedad));
        const allNovedadesData = Object.values(novedadesByCompany).flat();
        setAllNovedades(allNovedadesData);
        checkIfAllLoaded();
      });
      unsubscribes.push(novedadesUnsubscribe);

      // Setup Inspections listeners
      const inspectionsQuery = collection(firestore, 'empresas', company.id, 'inspecciones');
      const inspectionsUnsubscribe = onSnapshot(inspectionsQuery, (snapshot) => {
        inspectionsByCompany[company.id] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Inspection));
        const allInspectionsData = Object.values(inspectionsByCompany).flat();
        setAllInspections(allInspectionsData);
        checkIfAllLoaded();
      });
      unsubscribes.push(inspectionsUnsubscribe);
    });

    const checkIfAllLoaded = () => {
        const loadedCompanies = new Set([...Object.keys(novedadesByCompany), ...Object.keys(inspectionsByCompany)]);
        if(loadedCompanies.size === companies.length){
            setIsLoadingSubCollections(false);
        }
    }

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };

  }, [companies, firestore, isLoadingCompanies]);


  const totalStats = useMemo(() => {
    return allNovedades.reduce(
      (acc, novedad) => {
        if (novedad.tipo === 'accidente') acc.accidents += 1;
        else if (novedad.tipo === 'ausentismo') acc.absenteeism += novedad.diasAusencia || 0;
        else if (novedad.tipo === 'incapacidad') acc.disabilities += novedad.diasAusencia || 0;
        return acc;
      },
      { accidents: 0, absenteeism: 0, disabilities: 0 }
    );
  }, [allNovedades]);

  const chartData = useMemo(() => {
    if (!allNovedades) return [];
    
    const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
    const monthlyData: { [key: string]: { month: string, accidents: number; absenteeism: number; disabilities: number; } } = {};

    allNovedades.forEach(novedad => {
      let eventDate: Date;
      if (novedad.fecha instanceof Timestamp) {
        eventDate = novedad.fecha.toDate();
      } else if (typeof novedad.fecha === 'string') {
        eventDate = new Date(novedad.fecha);
      } else {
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

          if (novedad.tipo === 'accidente') monthlyData[key].accidents += 1;
          else if (novedad.tipo === 'ausentismo') monthlyData[key].absenteeism += novedad.diasAusencia || 0;
          else if (novedad.tipo === 'incapacidad') monthlyData[key].disabilities += novedad.diasAusencia || 0;
      }
    });

    return Object.values(monthlyData).sort((a, b) => {
        const [monthA, yearA] = a.month.split(' ');
        const [monthB, yearB] = b.month.split(' ');
        if (yearA !== yearB) return `20${yearA}`.localeCompare(`20${yearB}`);
        return monthNames.indexOf(monthA) - monthNames.indexOf(monthB);
    });

  }, [allNovedades]);

  const isLoading = isUserLoading || isLoadingCompanies || isLoadingSubCollections;

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Dashboard General</h1>
        <p className="ml-auto text-sm text-muted-foreground">Vista Agregada de Todas las Empresas</p>
      </div>
      <div className="space-y-4">
        <StatCards
          totalAccidents={totalStats.accidents}
          totalAbsenteeism={totalStats.absenteeism}
          totalDisabilities={totalStats.disabilities}
          totalInspections={allInspections.length}
          isLoading={isLoading}
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <div className="lg:col-span-4">
            <OverviewChart data={chartData} isLoading={isLoading} />
          </div>
          <div className="lg:col-span-3">
             <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle className="font-headline">Gestión de Empresas</CardTitle>
                <CardDescription>
                  Añada, edite y seleccione las empresas para gestionar su SG-SST de forma individual.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p>
                  Haga clic en el botón de abajo para ver la lista de todas sus empresas o para crear una nueva. Una vez que seleccione una empresa, podrá ver su dashboard específico con todas las herramientas de gestión.
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link href="/dashboard/empresas">
                    Gestionar Empresas <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}


export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  
  if (isUserLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin" />
      </div>
    )
  }

  return <GeneralDashboardContent />
}
