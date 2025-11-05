'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useToast } from '@/hooks/use-toast';
import { Loader2, UploadCloud } from 'lucide-react';
import { useState } from 'react';

const formSchema = z.object({
  file: z.any().refine((files) => files?.length > 0, 'Se requiere un archivo.'),
  descripcion: z.string().optional(),
  version: z.coerce.number().min(1, 'La versión debe ser al menos 1.'),
});

type FormValues = z.infer<typeof formSchema>;

interface DocumentFormProps {
  companyId: string;
  itemId?: string; // Make itemId optional
  onUploadSuccess?: () => void;
}

export function DocumentForm({ companyId, itemId, onUploadSuccess }: DocumentFormProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      descripcion: '',
      version: 1,
    },
  });

  const { handleSubmit, reset, register } = form;

  const fileRef = register("file");

  const onSubmit = async (data: FormValues) => {
    if (!companyId || !user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Información de empresa o usuario no disponible.' });
      return;
    }

    const fileToUpload = data.file[0];
    if (!fileToUpload) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se ha seleccionado ningún archivo.' });
      return;
    }

    setIsUploading(true);

    try {
      // 1. Upload file to Firebase Storage
      const storage = getStorage();
      const storagePath = `empresas/${companyId}/documentos/${itemId ? `${itemId}/` : ''}${Date.now()}_${fileToUpload.name}`;
      const storageRef = ref(storage, storagePath);
      const uploadResult = await uploadBytes(storageRef, fileToUpload);
      const downloadURL = await getDownloadURL(uploadResult.ref);

      // 2. Create document metadata in Firestore
      const collectionRef = collection(firestore, 'empresas', companyId, 'documentos');
      
      const docData: any = {
        empresaId: companyId,
        nombreArchivo: fileToUpload.name,
        tipoArchivo: fileToUpload.type,
        url: downloadURL,
        version: data.version,
        descripcion: data.descripcion,
        fechaSubida: serverTimestamp(),
        subidoPor: user.uid,
      };

      if (itemId) {
        docData.itemId = itemId;
      }

      await addDocumentNonBlocking(collectionRef, docData);

      toast({
        title: 'Éxito',
        description: 'Documento subido y registrado correctamente.',
      });

      reset();
      onUploadSuccess?.();

    } catch (error: any) {
      console.error('Error uploading document: ', error);
      toast({
        variant: 'destructive',
        title: 'Error al Subir',
        description: error.message || 'Ocurrió un error al subir el documento.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="file"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Archivo</FormLabel>
              <FormControl>
                <Input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png" {...fileRef} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="version"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Versión</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="descripcion"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción (Opcional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Breve descripción del contenido del documento..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" disabled={isUploading} className="w-full">
          {isUploading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <UploadCloud className="mr-2 h-4 w-4" />
          )}
          {isUploading ? 'Subiendo...' : 'Subir Documento'}
        </Button>
      </form>
    </Form>
  );
}
