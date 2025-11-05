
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
import { PlusCircle, MoreHorizontal, Edit, Trash2, Loader2, Archive, Calendar, AlertTriangle, Image as ImageIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { Asset, Company } from '@/lib/definitions';
import { collection, doc, query, orderBy } from 'firebase/firestore';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { use, useState } from 'react';
import { format, isPast, differenceInDays } from 'date-fns';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import { AssetForm } from '@/components/assets/asset-form';
import { InspectionForm } from '@/components/inspections/inspection-form';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


function AssetsTableSkeleton() {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              {[...Array(6)].map((_, i) => (
                <TableHead key={i}><Skeleton className="h-5 w-full" /></TableHead>
              ))}
              <TableHead><span className="sr-only">Acciones</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, i) => (
              <TableRow key={i}>
                {[...Array(6)].map((_, j) => (
                  <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>
                ))}
                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
}

function AssetRow({ asset, companyId }: { asset: Asset, companyId: string }) {
    const [isInspectOpen, setIsInspectOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);

    const proximaInspeccionDate = asset.proximaInspeccion?.toDate();
    const isOverdue = proximaInspeccionDate && isPast(proximaInspeccionDate);
    const daysUntilDue = proximaInspeccionDate ? differenceInDays(proximaInspeccionDate, new Date()) : null;
    
    let badgeVariant: 'default' | 'secondary' | 'destructive' = 'default';
    let badgeText = proximaInspeccionDate ? format(proximaInspeccionDate, "PPP") : 'N/A';
    
    if (isOverdue) {
        badgeVariant = 'destructive';
        badgeText = `Vencido - ${format(proximaInspeccionDate!, "PPP")}`;
    } else if (daysUntilDue !== null && daysUntilDue <= 30) {
        badgeVariant = 'secondary';
        badgeText = `Próximo a Vencer - ${format(proximaInspeccionDate!, "PPP")}`;
    }

    return (
        <>
            <TableRow>
                <TableCell>
                    <Avatar>
                        <AvatarImage src={asset.fotoURL} alt={asset.nombre} />
                        <AvatarFallback><ImageIcon className="h-4 w-4" /></AvatarFallback>
                    </Avatar>
                </TableCell>
                <TableCell className="font-medium">{asset.nombre}</TableCell>
                <TableCell>{asset.tipo}</TableCell>
                <TableCell className="hidden md:table-cell">{asset.ubicacion}</TableCell>
                <TableCell className="hidden sm:table-cell">{asset.estado}</TableCell>
                <TableCell className="hidden md:table-cell">
                    {proximaInspeccionDate ? (
                         <Badge variant={badgeVariant} className="flex items-center gap-2">
                             {isOverdue && <AlertTriangle className="h-3 w-3" />}
                             {badgeText}
                         </Badge>
                    ) : 'N/A'}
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
                            <DropdownMenuItem onSelect={() => setIsInspectOpen(true)}>
                                <Calendar className="mr-2 h-4 w-4" />Registrar Inspección
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setIsEditOpen(true)}>
                                <Edit className="mr-2 h-4 w-4" />Editar Activo
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />Eliminar
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </TableCell>
            </TableRow>
            <Dialog open={isInspectOpen} onOpenChange={setIsInspectOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Registrar Inspección para: {asset.nombre}</DialogTitle>
                        <DialogDescription>
                            Complete los detalles de la inspección a continuación. Esto actualizará la próxima fecha de inspección del activo.
                        </DialogDescription>
                    </DialogHeader>
                    <InspectionForm
                        companyId={companyId}
                        assetId={asset.id}
                        assetType={asset.tipo}
                        onCreateSuccess={() => setIsInspectOpen(false)}
                    />
                </DialogContent>
            </Dialog>
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                 <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Editar Activo: {asset.nombre}</DialogTitle>
                        <DialogDescription>
                            Modifique los detalles del activo y guarde los cambios.
                        </DialogDescription>
                    </DialogHeader>
                    <AssetForm
                        companyId={companyId}
                        asset={asset}
                        onSuccess={() => setIsEditOpen(false)}
                    />
                </DialogContent>
            </Dialog>
        </>
    );
}

function AssetsPageContent({ companyId }: { companyId: string }) {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const companyRef = useMemoFirebase(() => {
        if (!firestore || !companyId || !user) return null;
        return doc(firestore, 'empresas', companyId);
    }, [firestore, companyId, user]);
    const { data: company, isLoading: isLoadingCompany } = useDoc<Company>(companyRef);

    const assetsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, 'empresas', companyId, 'activos'), orderBy('nombre', 'asc'));
    }, [firestore, companyId, user]);

    const { data: assets, isLoading: isLoadingAssets } = useCollection<Asset>(assetsQuery);
    
    const isLoading = isUserLoading || isLoadingCompany || isLoadingAssets;

    if (isLoading && !company) {
        return (
            <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-lg font-semibold md:text-2xl font-headline">Gestión de Activos</h1>
                        <div className="text-sm text-muted-foreground">
                            {isLoadingCompany ? <Skeleton className="h-5 w-48 mt-1" /> : `Empresa: ${company?.nombre}`}
                        </div>
                    </div>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="h-4 w-4 mr-2" />
                            Añadir Activo
                        </Button>
                    </DialogTrigger>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Inventario de Activos</CardTitle>
                        <CardDescription>
                            Cree y gestione la hoja de vida de los activos sujetos a inspección.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                    {isLoadingAssets ? (
                        <AssetsTableSkeleton />
                    ) : assets && assets.length > 0 ? (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[80px]">Foto</TableHead>
                                        <TableHead>Nombre</TableHead>
                                        <TableHead>Tipo</TableHead>
                                        <TableHead className="hidden md:table-cell">Ubicación</TableHead>
                                        <TableHead className="hidden sm:table-cell">Estado</TableHead>
                                        <TableHead className="hidden md:table-cell">Próxima Inspección</TableHead>
                                        <TableHead><span className="sr-only">Acciones</span></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {assets.map((asset) => (
                                       <AssetRow key={asset.id} asset={asset} companyId={companyId} />
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <Archive className="w-16 h-16 text-muted-foreground" />
                            <h3 className="mt-4 text-lg font-semibold">No hay activos registrados</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Empiece añadiendo el primer activo para esta empresa.
                            </p>
                            <DialogTrigger asChild>
                                <Button className="mt-4">
                                    <PlusCircle className="h-4 w-4 mr-2" />
                                    Añadir Activo
                                </Button>
                            </DialogTrigger>
                        </div>
                    )}
                    </CardContent>
                </Card>
            </div>
             <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Añadir Nuevo Activo</DialogTitle>
                    <DialogDescription>
                        Complete los detalles del activo para crear su hoja de vida.
                    </DialogDescription>
                </DialogHeader>
                <AssetForm companyId={companyId} onSuccess={() => setIsCreateOpen(false)} />
            </DialogContent>
        </Dialog>
    );
}

export default function CompanyAssetsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <AssetsPageContent companyId={id} />;
}

    