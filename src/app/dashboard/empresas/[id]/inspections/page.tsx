'use client';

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
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Eye, Edit, Trash2, Loader2, ListChecks, CheckCircle2, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { Inspection, Company } from '@/lib/definitions';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { use } from 'react';

function InspectionsTableSkeleton() {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Activo</TableHead>
              <TableHead className="hidden sm:table-cell">Fecha</TableHead>
              <TableHead className="hidden md:table-cell">Responsable</TableHead>
              <TableHead>Resultado</TableHead>
              <TableHead><span className="sr-only">Acciones</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
}

const badgeVariants: { [key: string]: 'default' | 'secondary' | 'destructive' } = {
    'conforme': 'default',
    'no-conforme': 'destructive'
};

function InspectionsPageContent({ companyId }: { companyId: string }) {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();

    const companyRef = useMemoFirebase(() => {
        if (!firestore || !companyId || !user) return null;
        return doc(firestore, 'empresas', companyId);
    }, [firestore, companyId, user]);
    const { data: company, isLoading: isLoadingCompany } = useDoc<Company>(companyRef);

    const inspectionsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'empresas', companyId, 'inspecciones'), orderBy('fecha', 'desc'));
    }, [firestore, companyId, user]);

    const { data: inspections, isLoading: isLoadingInspections } = useCollection<Inspection>(inspectionsQuery);
    
    const isLoading = isUserLoading || isLoadingCompany || isLoadingInspections;

    if (isLoading && !company) {
        return (
            <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <h1 className="text-lg font-semibold md:text-2xl font-headline">Historial de Inspecciones</h1>
                        <div className="text-sm text-muted-foreground">
                            {isLoadingCompany ? <Skeleton className="h-5 w-48 mt-1" /> : `Empresa: ${company?.nombre}`}
                        </div>
                    </div>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Todas las Inspecciones</CardTitle>
                        <CardDescription>
                            Aquí puede ver un registro completo de todas las inspecciones realizadas.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                    {isLoadingInspections ? (
                        <InspectionsTableSkeleton />
                    ) : inspections && inspections.length > 0 ? (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Activo</TableHead>
                                        <TableHead className="hidden sm:table-cell">Fecha</TableHead>
                                        <TableHead className="hidden md:table-cell">Responsable</TableHead>
                                        <TableHead>Resultado</TableHead>
                                        <TableHead><span className="sr-only">Acciones</span></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {inspections.map((insp) => (
                                        <TableRow key={insp.id}>
                                            <TableCell className="font-medium truncate max-w-xs">{insp.activoId}</TableCell>
                                            <TableCell className="hidden sm:table-cell">
                                                {insp.fecha?.toDate().toLocaleDateString() ?? 'N/A'}
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">{insp.responsable}</TableCell>
                                            <TableCell>
                                                <Badge variant={badgeVariants[insp.estado] || 'default'}>
                                                    {insp.estado}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                    <Button aria-haspopup="true" size="icon" variant="ghost">
                                                        <MoreHorizontal className="h-4 w-4" />
                                                        <span className="sr-only">Toggle menu</span>
                                                    </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                                                        <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />Ver Detalles</DropdownMenuItem>
                                                        <DropdownMenuItem><Edit className="mr-2 h-4 w-4" />Editar</DropdownMenuItem>
                                                        <DropdownMenuItem className="text-destructive"><Trash2 className="mr-2 h-4 w-4" />Eliminar</DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <ListChecks className="w-16 h-16 text-muted-foreground" />
                            <h3 className="mt-4 text-lg font-semibold">No hay inspecciones</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Vaya a la sección de Activos para registrar la primera inspección.
                            </p>
                        </div>
                    )}
                    </CardContent>
                </Card>
            </div>
    );
}


export default function CompanyInspectionsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <InspectionsPageContent companyId={id} />;
}
