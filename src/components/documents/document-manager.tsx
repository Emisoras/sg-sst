'use client';

import { useState } from 'react';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Document } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DocumentForm } from './document-form';
import { UploadCloud, File, Download, Loader2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '../ui/badge';
import { Skeleton } from '../ui/skeleton';

interface DocumentManagerProps {
    companyId: string;
    itemId: string;
}

function DocumentListSkeleton() {
    return (
        <div className="space-y-2">
            {[...Array(2)].map((_, i) => (
                <div key={i} className="flex items-center justify-between rounded-md border p-3">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-6 w-6" />
                        <div className="space-y-1">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-20" />
                        </div>
                    </div>
                    <Skeleton className="h-8 w-8" />
                </div>
            ))}
        </div>
    );
}

export function DocumentManager({ companyId, itemId }: DocumentManagerProps) {
    const firestore = useFirestore();
    const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);

    const documentsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(
            collection(firestore, 'empresas', companyId, 'documentos'),
            where('itemId', '==', itemId)
        );
    }, [firestore, companyId, itemId]);

    const { data: documents, isLoading } = useCollection<Document>(documentsQuery);

    return (
        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <div className="w-full">
                <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold text-sm">Evidencias Documentales</h4>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                            <UploadCloud className="mr-2 h-4 w-4" />
                            Subir Evidencia
                        </Button>
                    </DialogTrigger>
                </div>
                
                <div className="rounded-md border p-4 min-h-[100px]">
                    {isLoading ? (
                       <DocumentListSkeleton />
                    ) : documents && documents.length > 0 ? (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Archivo</TableHead>
                                    <TableHead className='text-center'>Versión</TableHead>
                                    <TableHead className='text-right'>Acción</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {documents.map((doc) => (
                                    <TableRow key={doc.id}>
                                        <TableCell className="font-medium flex items-center gap-2">
                                            <File className="h-4 w-4 text-muted-foreground" />
                                            <span className='truncate max-w-xs'>{doc.nombreArchivo}</span>
                                        </TableCell>
                                        <TableCell className='text-center'>
                                            <Badge variant="secondary">v{doc.version}</Badge>
                                        </TableCell>
                                        <TableCell className='text-right'>
                                            <Button variant="ghost" size="icon" asChild>
                                                <a href={doc.url} target="_blank" rel="noopener noreferrer">
                                                    <Download className="h-4 w-4" />
                                                </a>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    ) : (
                        <div className="text-center py-4">
                            <p className="text-sm text-muted-foreground">No hay documentos de evidencia para este ítem.</p>
                        </div>
                    )}
                </div>
            </div>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Subir Evidencia</DialogTitle>
                    <DialogDescription>
                        Cargue un nuevo documento como evidencia para este ítem.
                    </DialogDescription>
                </DialogHeader>
                <DocumentForm
                    companyId={companyId}
                    itemId={itemId}
                    onUploadSuccess={() => setIsUploadDialogOpen(false)}
                />
            </DialogContent>
        </Dialog>
    );
}
