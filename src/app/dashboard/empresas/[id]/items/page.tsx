'use client';

import { use, useEffect, useMemo, useState } from 'react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser, setDocumentNonBlocking } from '@/firebase';
import { SgsstItem, CompanySgsstItem, Company } from '@/lib/definitions';
import { collection, doc, query, where } from 'firebase/firestore';
import { Loader2, ClipboardList, Info } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { DocumentManager } from '@/components/documents/document-manager';
import { Separator } from '@/components/ui/separator';

function ItemsListSkeleton() {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
            <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div className="space-y-1.5">
                        <Skeleton className="h-6 w-48" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-6 w-12" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4 mt-2" />
                </CardContent>
            </Card>
        ))}
      </div>
    );
}

function ItemsPageContent({ companyId }: { companyId: string }) {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  // 1. Get Company Data
  const companyRef = useMemoFirebase(() => {
    if (!firestore || !companyId || !user) return null;
    return doc(firestore, 'empresas', companyId);
  }, [firestore, companyId, user]);
  const { data: company, isLoading: isLoadingCompany } = useDoc<Company>(companyRef);

  // 2. Get ALL active items from the catalog. We will filter them on the client.
  const allItemsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'items'), where('activo', '==', true));
  }, [firestore]);
  const { data: allItems, isLoading: isLoadingItems } = useCollection<SgsstItem>(allItemsQuery);

  // 3. Get the applicability status for the current company
  const companyItemsQuery = useMemoFirebase(() => {
    if (!firestore || !companyId || !user) return null; 
    return collection(firestore, 'empresas', companyId, 'empresa_items');
  }, [firestore, companyId, user]);
  const { data: companyItems, isLoading: isLoadingCompanyItems } = useCollection<CompanySgsstItem>(companyItemsQuery);

  const applicableItemsMap = useMemo(() => {
    const map = new Map<string, CompanySgsstItem>();
    if (companyItems) {
      companyItems.forEach(item => {
        map.set(item.itemId, item);
      });
    }
    return map;
  }, [companyItems]);
  
  // 4. Perform ALL filtering on the client side once data is available
  const filteredItems = useMemo(() => {
    // Wait until both the company and the full item list are loaded
    if (!company || !allItems) {
      return [];
    }
    
    const { numeroTrabajadores, nivelRiesgo } = company;

    return allItems.filter(item => {
        const meetsRiskLevel = Array.isArray(item.nivelesRiesgo) && item.nivelesRiesgo.includes(nivelRiesgo);
        
        // Correctly handle undefined min/max worker counts
        const minWorkers = item.numeroTrabajadoresMinimo ?? 0;
        const maxWorkers = item.numeroTrabajadoresMaximo ?? Infinity;

        const meetsWorkerCount = numeroTrabajadores >= minWorkers && numeroTrabajadores <= maxWorkers;
        
        return meetsRiskLevel && meetsWorkerCount;
    });
  }, [company, allItems]);

  const handleApplicabilityChange = (itemId: string, isApplicable: boolean) => {
    if (!firestore || !user) return;

    // The document ID for 'empresa_items' should be the item ID itself to ensure uniqueness
    const companyItemRef = doc(firestore, 'empresas', companyId, 'empresa_items', itemId);
    
    const companyItemData = applicableItemsMap.get(itemId);

    const data: Omit<CompanySgsstItem, 'id'> = {
        empresaId: companyId,
        itemId: itemId,
        aplicable: isApplicable,
        comentarios: companyItemData?.comentarios || ''
    };

    setDocumentNonBlocking(companyItemRef, data, { merge: true });

    toast({
        title: "Estado actualizado",
        description: `El ítem ha sido marcado como ${isApplicable ? 'aplicable' : 'no aplicable'}.`,
    });
  };

  const isLoading = isUserLoading || isLoadingCompany || isLoadingItems || isLoadingCompanyItems;

  if (isLoading && (!company || !allItems)) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
            <ItemsListSkeleton />
        </div>
    );
  }

  return (
    <div className="space-y-4">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-lg font-semibold md:text-2xl font-headline">Ítems SG-SST Sugeridos</h1>
                <div className="text-sm text-muted-foreground">
                    {isLoadingCompany ? <Skeleton className="h-5 w-48 mt-1" /> : `Empresa: ${company?.nombre}`}
                </div>
            </div>
        </div>

        {company && (
             <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Filtro Automático Aplicado</AlertTitle>
                <AlertDescription>
                    Mostrando ítems para empresas con <b>{company.numeroTrabajadores} trabajadores</b> y <b>nivel de riesgo {company.nivelRiesgo}</b>.
                </AlertDescription>
            </Alert>
        )}

      <Card>
        <CardHeader>
          <CardTitle>Gestión de Aplicabilidad y Evidencias</CardTitle>
          <CardDescription>
            Active los ítems aplicables y gestione sus documentos de evidencia. Los cambios de aplicabilidad se guardan automáticamente.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {isLoading ? (
                <ItemsListSkeleton />
            ) : filteredItems && filteredItems.length > 0 ? (
                <div className="space-y-4">
                    {filteredItems.map((item) => {
                        const companyItemData = applicableItemsMap.get(item.id);
                        const isApplicable = companyItemData?.aplicable ?? false;

                        return (
                            <Card key={item.id} className={isApplicable ? 'bg-card' : 'bg-muted/50'}>
                                <CardHeader className="pb-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className='flex-grow'>
                                            <CardTitle className="text-lg">{item.nombre}</CardTitle>
                                            <CardDescription>Código: {item.codigo}</CardDescription>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <Switch
                                                id={`switch-${item.id}`}
                                                checked={isApplicable}
                                                onCheckedChange={(checked) => handleApplicabilityChange(item.id, checked)}
                                                aria-label={`Marcar ${item.nombre} como aplicable`}
                                            />
                                            <Label htmlFor={`switch-${item.id}`} className="text-sm font-medium">
                                                {isApplicable ? 'Aplicable' : 'No Aplicable'}
                                            </Label>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">{item.descripcion}</p>
                                </CardContent>
                                {isApplicable && (
                                    <>
                                        <Separator className="my-4" />
                                        <CardFooter className="flex-col items-start gap-4">
                                            <DocumentManager companyId={companyId} itemId={item.id} />
                                        </CardFooter>
                                    </>
                                )}
                            </Card>
                        )
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <ClipboardList className="w-16 h-16 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No se encontraron ítems aplicables</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                        No hay ítems en el catálogo que coincidan con el nivel de riesgo y número de trabajadores de esta empresa.
                    </p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function CompanySgsstItemsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <ItemsPageContent companyId={id} />;
}
