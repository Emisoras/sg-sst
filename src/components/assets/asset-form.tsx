'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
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
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, Save, CalendarIcon } from 'lucide-react';
import { AssetStatus, AssetType, Asset } from '@/lib/definitions';
import { cn } from '@/lib/utils';
import { format, add } from 'date-fns';
import { useEffect } from 'react';

const formSchema = z.object({
  nombre: z.string().min(3, 'El nombre es requerido.'),
  tipo: z.enum(['Extintor', 'Botiquin', 'Camilla', 'Equipo de emergencia']),
  ubicacion: z.string().min(3, 'La ubicación es requerida.'),
  fechaCompra: z.date({ required_error: 'La fecha de compra es requerida.'}),
  proximaInspeccion: z.date({ required_error: 'La fecha de próxima inspección es requerida.'}),
  estado: z.enum(['Activo', 'En Mantenimiento', 'De Baja']),
  notas: z.string().optional(),
  foto: z.any().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface AssetFormProps {
  companyId: string;
  asset?: Asset;
  onSuccess?: () => void;
}

export function AssetForm({ companyId, asset, onSuccess }: AssetFormProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const isEditing = !!asset;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: isEditing ? {
        ...asset,
        fechaCompra: asset.fechaCompra?.toDate(),
        proximaInspeccion: asset.proximaInspeccion?.toDate(),
        foto: undefined,
    } : {
      nombre: '',
      tipo: 'Extintor',
      ubicacion: '',
      estado: 'Activo',
      notas: '',
      foto: undefined,
    },
  });

  const { watch, setValue, register } = form;
  const tipoActivo = watch('tipo');
  const fechaCompra = watch('fechaCompra');
  const fotoFileRef = register("foto");

  useEffect(() => {
    // Only auto-populate if creating a new asset and both fields are set
    if (!isEditing && tipoActivo && fechaCompra) {
      const inspectionInterval = tipoActivo === 'Extintor' ? { years: 1 } : { months: 6 };
      const proximaInspeccion = add(fechaCompra, inspectionInterval);
      setValue('proximaInspeccion', proximaInspeccion, { shouldValidate: true });
    }
  }, [tipoActivo, fechaCompra, isEditing, setValue]);


  useEffect(() => {
    if (isEditing && asset) {
        form.reset({
            ...asset,
            fechaCompra: asset.fechaCompra?.toDate(),
            proximaInspeccion: asset.proximaInspeccion?.toDate(),
            foto: undefined,
        });
    }
  }, [asset, isEditing, form]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = error => reject(error);
    });
  };

  const onSubmit = async (data: FormValues) => {
    if (!companyId || !user) {
      toast({ variant: 'destructive', title: 'Error', description: 'Información de empresa o usuario no disponible.' });
      return;
    }

    try {
      let fotoURL = isEditing ? asset?.fotoURL : undefined;
      const fotoFile = data.foto?.[0];

      if (fotoFile) {
        fotoURL = await fileToBase64(fotoFile);
      }

      const dataToSave = {
        ...data,
        empresaId: companyId,
        fotoURL,
      };

      // @ts-ignore
      delete dataToSave.foto; // Remove file from data to be saved


      if (isEditing && asset) {
        const docRef = doc(firestore, 'empresas', companyId, 'activos', asset.id);
        await setDocumentNonBlocking(docRef, dataToSave, { merge: true });
        toast({ title: 'Éxito', description: 'Activo actualizado correctamente.' });
      } else {
        const collectionRef = collection(firestore, 'empresas', companyId, 'activos');
        await addDocumentNonBlocking(collectionRef, dataToSave);
        toast({ title: 'Éxito', description: 'Activo creado correctamente.' });
      }

      form.reset();
      onSuccess?.();

    } catch (error: any) {
      console.error('Error saving asset: ', error);
      toast({
        variant: 'destructive',
        title: 'Error al Guardar',
        description: error.message || 'Ocurrió un error al guardar el activo.',
      });
    }
  };
  
  const assetTypes: { value: AssetType, label: string }[] = [
    { value: 'Extintor', label: 'Extintor' },
    { value: 'Botiquin', label: 'Botiquín' },
    { value: 'Camilla', label: 'Camilla' },
    { value: 'Equipo de emergencia', label: 'Equipo de emergencia' },
  ];

  const assetStatuses: { value: AssetStatus, label: string }[] = [
    { value: 'Activo', label: 'Activo' },
    { value: 'En Mantenimiento', label: 'En Mantenimiento' },
    { value: 'De Baja', label: 'De Baja' },
  ];


  const isProcessing = form.formState.isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
            control={form.control}
            name="nombre"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Nombre Descriptivo</FormLabel>
                <FormControl>
                    <Input placeholder="Ej: Extintor Pasillo A" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="tipo"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Tipo de Activo</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Seleccione un tipo" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {assetTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
            control={form.control}
            name="ubicacion"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Ubicación</FormLabel>
                <FormControl>
                    <Input placeholder="Ej: Junto a la salida de emergencia" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        <FormField
          control={form.control}
          name="fechaCompra"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Fecha de Compra</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Seleccione una fecha</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date > new Date() || date < new Date("2000-01-01")}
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
          name="proximaInspeccion"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Próxima Inspección</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Seleccione una fecha</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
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
            name="estado"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Estado del Activo</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Seleccione un estado" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {assetStatuses.map(status => (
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
          name="notas"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notas (Opcional)</FormLabel>
              <FormControl>
                <Textarea placeholder="Cualquier nota adicional sobre el activo..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
            control={form.control}
            name="foto"
            render={() => (
                <FormItem>
                    <FormLabel>Foto del Activo</FormLabel>
                    <FormControl>
                        <Input type="file" accept="image/*" {...fotoFileRef} />
                    </FormControl>
                    <FormDescription>
                        {isEditing && asset?.fotoURL ? "Subir una nueva foto reemplazará la actual." : "Opcional."}
                    </FormDescription>
                    <FormMessage />
                </FormItem>
            )}
        />
        
        <Button type="submit" disabled={isProcessing} className="w-full">
          {isProcessing ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            isEditing ? <Save className="mr-2 h-4 w-4" /> : <PlusCircle className="mr-2 h-4 w-4" />
          )}
          {isProcessing ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Añadir Activo')}
        </Button>
      </form>
    </Form>
  );
}

    