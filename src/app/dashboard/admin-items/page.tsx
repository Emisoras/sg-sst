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
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
  } from "@/components/ui/alert-dialog"
import { Button } from '@/components/ui/button';
import { PlusCircle, MoreHorizontal, Edit, Trash2, Loader2, ClipboardList } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useFirestore, useUser, useMemoFirebase, deleteDocumentNonBlocking } from '@/firebase';
import { SgsstItem } from '@/lib/definitions';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import { ItemForm } from '@/components/items/item-form';
import { useToast } from '@/hooks/use-toast';

function ItemsTableSkeleton() {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead className="hidden md:table-cell">Estado</TableHead>
              <TableHead><span className="sr-only">Acciones</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell className="hidden md:table-cell"><Skeleton className="h-6 w-20" /></TableCell>
                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
}

function ItemRow({ item, onEdit, onDelete }: { item: SgsstItem, onEdit: () => void, onDelete: () => void }) {
    return (
        <TableRow>
            <TableCell className="font-medium">{item.codigo}</TableCell>
            <TableCell>{item.nombre}</TableCell>
            <TableCell className="hidden md:table-cell">
                <Badge variant={item.activo ? 'default' : 'outline'}>
                    {item.activo ? 'Activo' : 'Inactivo'}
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
                        <DropdownMenuItem onSelect={onEdit}>
                            <Edit className="mr-2 h-4 w-4" />Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onSelect={onDelete}>
                            <Trash2 className="mr-2 h-4 w-4" />Eliminar
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
        </TableRow>
    );
}

export default function AdminItemsPage() {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const { toast } = useToast();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<SgsstItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const itemsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'items'), orderBy('codigo', 'asc'));
    }, [firestore]);

    const { data: items, isLoading: isLoadingItems } = useCollection<SgsstItem>(itemsQuery);
    
    const isLoading = isUserLoading || isLoadingItems;

    const handleEdit = (item: SgsstItem) => {
        setSelectedItem(item);
        setIsDialogOpen(true);
    };

    const handleCreate = () => {
        setSelectedItem(null);
        setIsDialogOpen(true);
    }
    
    const handleDeleteRequest = (item: SgsstItem) => {
        setSelectedItem(item);
        setIsDeleteAlertOpen(true);
    };
    
    const confirmDelete = async () => {
        if (!selectedItem || !firestore) return;
        setIsDeleting(true);
        const itemDocRef = doc(firestore, 'items', selectedItem.id);
        
        try {
            await deleteDocumentNonBlocking(itemDocRef);
            toast({
                title: 'Ítem eliminado',
                description: 'El ítem ha sido eliminado correctamente.'
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error al eliminar',
                description: 'No se pudo eliminar el ítem.'
            });
            console.error(error);
        } finally {
            setIsDeleting(false);
            setIsDeleteAlertOpen(false);
            setSelectedItem(null);
        }
    };


    const handleSuccess = () => {
        setIsDialogOpen(false);
        setSelectedItem(null);
    }


    return (
        <>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <h1 className="text-lg font-semibold md:text-2xl font-headline">Administración de Ítems</h1>
                        <p className="text-sm text-muted-foreground">
                           Gestione el catálogo maestro de ítems del SG-SST.
                        </p>
                    </div>
                    <Button onClick={handleCreate} className="ml-4">
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Añadir Ítem
                    </Button>
                </div>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Catálogo de Ítems</CardTitle>
                        <CardDescription>
                            Cree, edite o elimine los ítems que se usarán para evaluar a las empresas.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                    {isLoading ? (
                        <ItemsTableSkeleton />
                    ) : items && items.length > 0 ? (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Código</TableHead>
                                        <TableHead>Nombre</TableHead>
                                        <TableHead className="hidden md:table-cell">Estado</TableHead>
                                        <TableHead><span className="sr-only">Acciones</span></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {items.map((item) => (
                                       <ItemRow 
                                            key={item.id} 
                                            item={item}
                                            onEdit={() => handleEdit(item)}
                                            onDelete={() => handleDeleteRequest(item)}
                                        />
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-center">
                            <ClipboardList className="w-16 h-16 text-muted-foreground" />
                            <h3 className="mt-4 text-lg font-semibold">No hay ítems registrados</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Empiece añadiendo el primer ítem al catálogo.
                            </p>
                            <Button className="mt-4" onClick={handleCreate}>
                                <PlusCircle className="h-4 w-4 mr-2" />
                                Añadir Ítem
                            </Button>
                        </div>
                    )}
                    </CardContent>
                </Card>
            </div>

             <Dialog open={isDialogOpen} onOpenChange={(open) => { if (!open) setSelectedItem(null); setIsDialogOpen(open);}}>
                <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{selectedItem ? 'Editar Ítem' : 'Añadir Nuevo Ítem'}</DialogTitle>
                        <DialogDescription>
                           {selectedItem ? 'Modifique los detalles del ítem.' : 'Complete los detalles para crear un nuevo ítem.'}
                        </DialogDescription>
                    </DialogHeader>
                    <ItemForm item={selectedItem ?? undefined} onSuccess={handleSuccess} />
                </DialogContent>
             </Dialog>

             <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>¿Está absolutamente seguro?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Esta acción no se puede deshacer. Esto eliminará permanentemente el ítem del catálogo maestro y podría afectar a las empresas que lo utilizan.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={confirmDelete}
                        disabled={isDeleting}
                        className="bg-destructive hover:bg-destructive/90"
                    >
                        {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Sí, eliminar
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
             </AlertDialog>
        </>
    );
}
