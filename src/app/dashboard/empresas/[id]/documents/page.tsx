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
import { PlusCircle, File, MoreHorizontal, Download, Edit, Trash2, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { Document, Company } from '@/lib/definitions';
import { collection, doc } from 'firebase/firestore';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from '@/components/ui/dropdown-menu';
import { use, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import { DocumentForm } from '@/components/documents/document-form';

function DocumentsTableSkeleton() {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead className="hidden sm:table-cell">Tipo</TableHead>
              <TableHead className="hidden md:table-cell">Subido</TableHead>
              <TableHead><span className="sr-only">Acciones</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(3)].map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-full" /></TableCell>
                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
}

function DocumentsPageContent({ companyId }: { companyId: string }) {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const companyRef = useMemoFirebase(() => {
        if (!firestore || !companyId || !user) return null;
        return doc(firestore, 'empresas', companyId);
    }, [firestore, companyId, user]);
    const { data: company, isLoading: isLoadingCompany } = useDoc<Company>(companyRef);

    const documentsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return collection(firestore, 'empresas', companyId, 'documentos');
    }, [firestore, companyId, user]);

    const { data: documents, isLoading: isLoadingDocuments } = useCollection<Document>(documentsQuery);

    const isLoading = isUserLoading || isLoadingCompany || isLoadingDocuments;

    if (isLoading && !company) {
        return (
            <div className="flex items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    return (
      <div className="space-y-4">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <div className="flex items-center justify-between">
                <div className='flex-1'>
                    <h1 className="text-lg font-semibold md:text-2xl font-headline">Gestión Documental</h1>
                    <div className="text-sm text-muted-foreground">
                        {isLoadingCompany ? <Skeleton className="h-5 w-48 mt-1" /> : `Empresa: ${company?.nombre}`}
                    </div>
                </div>
                <DialogTrigger asChild>
                    <Button className="ml-4">
                        <PlusCircle className="h-4 w-4 mr-2" />
                        Subir
                    </Button>
                </DialogTrigger>
            </div>
            <Card>
            <CardHeader>
                <CardTitle>Biblioteca de Documentos</CardTitle>
                <CardDescription>
                Suba y organice los documentos del SG-SST para esta empresa.
                </CardDescription>
            </CardHeader>
            <CardContent>
            {isLoadingDocuments ? (
                <DocumentsTableSkeleton />
                ) : documents && documents.length > 0 ? (
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Nombre Archivo</TableHead>
                                <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                                <TableHead className="hidden md:table-cell">Fecha de Subida</TableHead>
                                <TableHead className="hidden sm:table-cell">Versión</TableHead>
                                <TableHead><span className="sr-only">Acciones</span></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {documents.map((doc) => (
                                    <TableRow key={doc.id}>
                                        <TableCell className="font-medium truncate max-w-xs">{doc.nombreArchivo}</TableCell>
                                        <TableCell className="hidden sm:table-cell truncate max-w-[100px]">{doc.tipoArchivo}</TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            {doc.fechaSubida && typeof doc.fechaSubida.toDate === 'function'
                                            ? doc.fechaSubida.toDate().toLocaleDateString()
                                            : 'N/A'}
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">{`v${doc.version}`}</TableCell>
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
                                                <DropdownMenuItem onSelect={() => window.open(doc.url, '_blank')}><Download className="mr-2 h-4 w-4" />Descargar</DropdownMenuItem>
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
                        <File className="w-16 h-16 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-semibold">No hay documentos</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Empiece subiendo el primer documento para esta empresa.
                        </p>
                        <DialogTrigger asChild>
                            <Button className="mt-4">
                                <PlusCircle className="h-4 w-4 mr-2" />
                                Subir Documento
                            </Button>
                        </DialogTrigger>
                    </div>
                )}
            </CardContent>
            </Card>
             <DialogContent className="sm:max-w-md">
                <DialogHeader>
                <DialogTitle>Subir Nuevo Documento</DialogTitle>
                <DialogDescription>
                    Seleccione un archivo y complete los detalles a continuación.
                </DialogDescription>
                </DialogHeader>
                <DocumentForm companyId={companyId} onUploadSuccess={() => setIsDialogOpen(false)} />
            </DialogContent>
        </Dialog>
      </div>
    );
}


export default function CompanyDocumentsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    return <DocumentsPageContent companyId={id} />;
}
