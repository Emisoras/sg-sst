'use client';

import { use, useMemo, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2, CalendarClock } from 'lucide-react';
import { NovedadForm } from '@/components/statistics/novedad-form';
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import { Novedad, Company } from '@/lib/definitions';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

function NovedadesTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="hidden sm:table-cell">Fecha</TableHead>
              <TableHead>Empleado</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="hidden md:table-cell">Descripción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(4)].map((_, i) => (
              <TableRow key={i}>
                <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-full" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

const badgeVariants: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
  accidente: 'destructive',
  ausentismo: 'secondary',
  incapacidad: 'default',
};

function StatisticsPageContent({ companyId }: { companyId: string }) {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const companyRef = useMemoFirebase(() => {
    if (!firestore || !companyId || !user) return null;
    return doc(firestore, 'empresas', companyId);
  }, [firestore, companyId, user]);
  const { data: company, isLoading: isLoadingCompany } = useDoc<Company>(companyRef);

  const novedadesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'empresas', companyId, 'novedades'), orderBy('fecha', 'desc'));
  }, [firestore, companyId, user]);

  const { data: novedades, isLoading: isLoadingNovedades, error } = useCollection<Novedad>(novedadesQuery);

  const isLoading = isUserLoading || isLoadingCompany || isLoadingNovedades;

  if (isLoading && !company) {
    return (
        <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }
  
  return (
    <div className="space-y-4">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Registro de Novedades</h1>
        <div className="text-sm text-muted-foreground">
            {isLoadingCompany ? <Skeleton className="h-5 w-48" /> : `Empresa: ${company?.nombre}`}
        </div>
        <p className="text-sm text-muted-foreground">Registre y consulte los eventos de SST como accidentes, ausentismos e incapacidades.</p>

        <div className="grid gap-8 lg:grid-cols-5">
            <div className="lg:col-span-3">
                <Card>
                <CardHeader>
                    <CardTitle>Historial de Novedades</CardTitle>
                    <CardDescription>
                    Eventos de SST registrados para esta empresa, ordenados por fecha más reciente.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoadingNovedades ? (
                        <NovedadesTableSkeleton />
                    ) : novedades && novedades.length > 0 ? (
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                            <TableRow>
                                <TableHead className="hidden sm:table-cell">Fecha</TableHead>
                                <TableHead>Empleado</TableHead>
                                <TableHead>Tipo</TableHead>
                                <TableHead className="hidden md:table-cell">Descripción</TableHead>
                                <TableHead className='text-right'>Días</TableHead>
                            </TableRow>
                            </TableHeader>
                            <TableBody>
                            {novedades.map((novedad) => (
                                <TableRow key={novedad.id}>
                                    <TableCell className="hidden sm:table-cell font-medium">{novedad.fecha?.toDate ? novedad.fecha.toDate().toLocaleDateString() : 'N/A'}</TableCell>
                                    <TableCell>{novedad.nombreEmpleado}</TableCell>
                                    <TableCell>
                                        <Badge variant={badgeVariants[novedad.tipo] || 'default'}>
                                            {novedad.tipo}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">{novedad.descripcion}</TableCell>
                                    <TableCell className='text-right'>{novedad.diasAusencia ?? 'N/A'}</TableCell>
                                </TableRow>
                            ))}
                            </TableBody>
                        </Table>
                    </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <CalendarClock className="w-16 h-16 text-muted-foreground" />
                            <h3 className="mt-4 text-lg font-semibold">No hay novedades registradas</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Empiece registrando el primer evento en el formulario.
                            </p>
                        </div>
                    )}
                </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Registrar Nueva Novedad</CardTitle>
                        <CardDescription>
                        Añada los detalles de un nuevo evento de SST.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <NovedadForm companyId={companyId} />
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  );
}


export default function CompanyStatisticsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <StatisticsPageContent companyId={id} />;
}
