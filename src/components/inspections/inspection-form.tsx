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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useUser, addDocumentNonBlocking, setDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useState } from 'react';
import { add } from 'date-fns';

const formSchema = z.object({
  fecha: z.date({ required_error: 'La fecha es requerida.'}),
  responsable: z.string().min(3, 'El responsable es requerido.'),
  estado: z.enum(['conforme', 'no-conforme']),
  observaciones: z.string().optional(),
  foto1: z.any().optional(),
  foto2: z.any().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface InspectionFormProps {
  companyId: string;
  assetId: string;
  assetType: string;
  onCreateSuccess?: () => void;
}

export function InspectionForm({ companyId, assetId, assetType, onCreateSuccess }: InspectionFormProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      responsable: '',
      estado: 'conforme',
      observaciones: '',
    },
  });

  const {
    handleSubmit,
    reset,
    register,
    formState: { isSubmitting },
  } = form;

  const fileRef1 = register("foto1");
  const fileRef2 = register("foto2");

  const uploadImage = async (file: File, path: string) => {
    if (!file) return null;
    const storage = getStorage();
    const storageRef = ref(storage, path);
    const uploadResult = await uploadBytes(storageRef, file);
    return getDownloadURL(uploadResult.ref);
  };

  const onSubmit = async (data: FormValues) => {
    if (!companyId || !user || !assetId) {
      toast({ variant: 'destructive', title: 'Error', description: 'Información de empresa, activo o usuario no disponible.' });
      return;
    }
    
    setIsProcessing(true);

    try {
      // 1. Upload images
      const foto1 = data.foto1?.[0];
      const foto2 = data.foto2?.[0];
      const foto1URL = foto1 ? await uploadImage(foto1, `empresas/${companyId}/inspecciones/${Date.now()}_1_${foto1.name}`) : null;
      const foto2URL = foto2 ? await uploadImage(foto2, `empresas/${companyId}/inspecciones/${Date.now()}_2_${foto2.name}`) : null;
      
      // 2. Add inspection document
      const collectionRef = collection(firestore, 'empresas', companyId, 'inspecciones');
      const docData = {
        ...data,
        empresaId: companyId,
        activoId: assetId,
        fecha: data.fecha,
        foto1URL: foto1URL,
        foto2URL: foto2URL,
      };
      delete (docData as any).foto1;
      delete (docData as any).foto2;
      await addDocumentNonBlocking(collectionRef, docData);

      // 3. Update next inspection date on the asset
      const assetRef = doc(firestore, 'empresas', companyId, 'activos', assetId);
      const inspectionInterval = assetType === 'Extintor' ? { years: 1 } : { months: 6 };
      const proximaInspeccion = add(data.fecha, inspectionInterval);

      await setDocumentNonBlocking(assetRef, { proximaInspeccion }, { merge: true });

      toast({
        title: 'Éxito',
        description: 'Inspección registrada y próxima fecha actualizada.',
      });

      reset();
      onCreateSuccess?.();

    } catch (error: any) {
      console.error('Error creating inspection: ', error);
      toast({
        variant: 'destructive',
        title: 'Error al Crear',
        description: error.message || 'Ocurrió un error al crear la inspección.',
      });
    } finally {
        setIsProcessing(false);
    }
  };
  
  const inspectionStatuses: { value: 'conforme' | 'no-conforme', label: string }[] = [
    { value: 'conforme', label: 'Conforme' },
    { value: 'no-conforme', label: 'No Conforme' },
  ];

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="fecha"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Fecha de Inspección</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Seleccione una fecha</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) =>
                      date > new Date() || date < new Date("1900-01-01")
                    }
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="responsable"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Responsable</FormLabel>
              <FormControl>
                <Input placeholder="Ej: Juan Pérez" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="estado"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Resultado</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccione un estado" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {inspectionStatuses.map(status => (
                     <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="observaciones"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observaciones (Opcional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Describa cualquier observación relevante..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="foto1"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Imagen 1 (Opcional)</FormLabel>
              <FormControl>
                <Input type="file" accept="image/*" {...fileRef1} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="foto2"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Imagen 2 (Opcional)</FormLabel>
              <FormControl>
                <Input type="file" accept="image/*" {...fileRef2} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" disabled={isProcessing} className="w-full">
          {isProcessing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <PlusCircle className="mr-2 h-4 w-4" />
          )}
          {isProcessing ? 'Guardando...' : 'Guardar Inspección'}
        </Button>
      </form>
    </Form>
  );
}
