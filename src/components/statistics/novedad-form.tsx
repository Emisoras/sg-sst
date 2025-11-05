'use client';

import { useForm, Controller } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, addDocumentNonBlocking, useUser } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle, CalendarIcon } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { NovedadTipo } from '@/lib/definitions';
import { useState } from 'react';

const formSchema = z.object({
  nombreEmpleado: z.string().min(3, 'El nombre del empleado es requerido.'),
  fecha: z.date({ required_error: 'La fecha es requerida.'}),
  tipo: z.enum(['accidente', 'ausentismo', 'incapacidad'], { required_error: 'Debe seleccionar un tipo de novedad.'}),
  descripcion: z.string().min(5, 'La descripción es requerida.'),
  diasAusencia: z.coerce.number().int().min(0, 'No puede ser un número negativo.').optional(),
}).refine(data => {
    // 'diasAusencia' is required if tipo is 'ausentismo' or 'incapacidad'
    if (data.tipo === 'ausentismo' || data.tipo === 'incapacidad') {
        return data.diasAusencia !== undefined && data.diasAusencia >= 0;
    }
    return true;
}, {
    message: "Los días de ausencia son requeridos para este tipo de novedad.",
    path: ["diasAusencia"],
});

type FormValues = z.infer<typeof formSchema>;

interface NovedadFormProps {
  companyId: string;
}

export function NovedadForm({ companyId }: NovedadFormProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nombreEmpleado: '',
      descripcion: '',
      diasAusencia: 0,
    },
  });

  const {
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting },
  } = form;

  const tipoNovedad = watch('tipo');

  const onSubmit = async (data: FormValues) => {
    if (!companyId || !user) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'ID de la empresa o usuario no encontrado.',
      });
      return;
    }

    try {
      const collectionRef = collection(firestore, 'empresas', companyId, 'novedades');
      
      const dataToCreate = {
        ...data,
        empresaId: companyId,
        userId: user.uid,
        fecha: serverTimestamp(),
      };

      if (data.tipo === 'accidente') {
        delete dataToCreate.diasAusencia;
      }

      await addDocumentNonBlocking(collectionRef, dataToCreate);
      
      toast({
        title: 'Éxito',
        description: 'Novedad registrada correctamente.',
      });
      reset();
    } catch (error) {
      console.error('Error saving novedad: ', error);
      toast({
        variant: 'destructive',
        title: 'Error al Guardar',
        description: 'Ocurrió un error al registrar la novedad.',
      });
    }
  };

  const novedadTypes: { value: NovedadTipo, label: string }[] = [
    { value: 'accidente', label: 'Accidente' },
    { value: 'ausentismo', label: 'Ausentismo' },
    { value: 'incapacidad', label: 'Incapacidad' },
  ];

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <FormField
            control={form.control}
            name="nombreEmpleado"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Nombre del Empleado</FormLabel>
                <FormControl>
                    <Input placeholder="Ej: Juan Pérez" {...field} />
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
                <FormLabel>Tipo de Novedad</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Seleccione un tipo" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                        {novedadTypes.map(type => (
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
          name="fecha"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Fecha del Evento</FormLabel>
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
                      date > new Date() || date < new Date("2000-01-01")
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
            name="descripcion"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Descripción del Evento</FormLabel>
                <FormControl>
                    <Textarea placeholder="Describa brevemente lo ocurrido..." {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
        />
        {(tipoNovedad === 'ausentismo' || tipoNovedad === 'incapacidad') && (
             <FormField
                control={form.control}
                name="diasAusencia"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Días de Ausencia / Incapacidad</FormLabel>
                    <FormControl>
                        <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
        )}
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <PlusCircle className="mr-2 h-4 w-4" />
          )}
          Añadir Novedad
        </Button>
      </form>
    </Form>
  );
}
    