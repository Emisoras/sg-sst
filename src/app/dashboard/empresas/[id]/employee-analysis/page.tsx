'use client';

import { use, useMemo } from 'react';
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
import { Loader2, User, ShieldAlert, UserX, Activity, Trophy } from 'lucide-react';
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { collection, doc, query } from 'firebase/firestore';
import { Novedad, Company } from '@/lib/definitions';
import { Skeleton } from '@/components/ui/skeleton';

interface EmployeeStat {
    name: string;
    accidents: number;
    absenteeismDays: number;
    disabilityDays: number;
}

function EmployeeAnalysisPageContent({ companyId }: { companyId: string }) {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
  
    const companyRef = useMemoFirebase(() => {
      if (!firestore || !companyId || !user) return null;
      return doc(firestore, 'empresas', companyId);
    }, [firestore, companyId, user]);
    const { data: company, isLoading: isLoadingCompany } = useDoc<Company>(companyRef);
  
    const novedadesQuery = useMemoFirebase(() => {
      if (!firestore || !user) return null;
      return query(collection(firestore, 'empresas', companyId, 'novedades'));
    }, [firestore, companyId, user]);
  
    const { data: novedades, isLoading: isLoadingNovedades } = useCollection<Novedad>(novedadesQuery);
  
    const employeeStats: EmployeeStat[] = useMemo(() => {
      if (!novedades) return [];
  
      const statsMap = new Map<string, EmployeeStat>();
  
      novedades.forEach(novedad => {
        const employeeName = novedad.nombreEmpleado;
        if (!statsMap.has(employeeName)) {
          statsMap.set(employeeName, {
            name: employeeName,
            accidents: 0,
            absenteeismDays: 0,
            disabilityDays: 0,
          });
        }
  
        const currentStats = statsMap.get(employeeName)!;
  
        switch (novedad.tipo) {
          case 'accidente':
            currentStats.accidents += 1;
            break;
          case 'ausentismo':
            currentStats.absenteeismDays += novedad.diasAusencia || 0;
            break;
          case 'incapacidad':
            currentStats.disabilityDays += novedad.diasAusencia || 0;
            break;
        }
      });
  
      return Array.from(statsMap.values()).sort((a,b) => b.accidents - a.accidents);
    }, [novedades]);

    const topEmployees = useMemo(() => {
        if (employeeStats.length === 0) {
            return {
                accidents: { name: 'N/A', value: 0 },
                absenteeism: { name: 'N/A', value: 0 },
                disabilities: { name: 'N/A', value: 0 },
            }
        }
        const topAccidents = [...employeeStats].sort((a,b) => b.accidents - a.accidents)[0] || { name: 'N/A', accidents: 0 };
        const topAbsenteeism = [...employeeStats].sort((a,b) => b.absenteeismDays - a.absenteeismDays)[0] || { name: 'N/A', absenteeismDays: 0 };
        const topDisabilities = [...employeeStats].sort((a,b) => b.disabilityDays - a.disabilityDays)[0] || { name: 'N/A', disabilityDays: 0 };

        return {
            accidents: { name: topAccidents.name, value: topAccidents.accidents },
            absenteeism: { name: topAbsenteeism.name, value: topAbsenteeism.absenteeismDays },
            disabilities: { name: topDisabilities.name, value: topDisabilities.disabilityDays },
        }

    }, [employeeStats]);
  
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
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Análisis de Novedades por Empleado</h1>
        <div className="text-sm text-muted-foreground">
          {isLoadingCompany ? <Skeleton className="h-5 w-48" /> : `Empresa: ${company?.nombre}`}
        </div>
        <p className="text-sm text-muted-foreground">Analice los indicadores de SST agrupados por cada empleado.</p>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Accidentes</CardTitle>
              <ShieldAlert className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{topEmployees.accidents.name}</div>
              <p className="text-xs text-muted-foreground">{topEmployees.accidents.value} accidentes reportados</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Ausentismo</CardTitle>
              <UserX className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{topEmployees.absenteeism.name}</div>
              <p className="text-xs text-muted-foreground">{topEmployees.absenteeism.value} días de ausencia</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Top Incapacidades</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{topEmployees.disabilities.name}</div>
              <p className="text-xs text-muted-foreground">{topEmployees.disabilities.value} días de incapacidad</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Estadísticas por Empleado</CardTitle>
            <CardDescription>Resumen de novedades de todo el personal.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingNovedades ? (
              <div className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : employeeStats.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nombre del Empleado</TableHead>
                      <TableHead className="text-center">Accidentes</TableHead>
                      <TableHead className="text-center hidden sm:table-cell">Días Ausentismo</TableHead>
                      <TableHead className="text-center hidden sm:table-cell">Días Incapacidad</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {employeeStats.map((stat) => (
                      <TableRow key={stat.name}>
                        <TableCell className="font-medium">{stat.name}</TableCell>
                        <TableCell className="text-center">{stat.accidents}</TableCell>
                        <TableCell className="text-center hidden sm:table-cell">{stat.absenteeismDays}</TableCell>
                        <TableCell className="text-center hidden sm:table-cell">{stat.disabilityDays}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <User className="w-16 h-16 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No hay datos de empleados</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Registre novedades para comenzar a ver las estadísticas de los empleados.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }
  
  export default function EmployeeAnalysisPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <EmployeeAnalysisPageContent companyId={id} />;
  }
  
