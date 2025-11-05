'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Skeleton } from '../ui/skeleton';

const chartConfig = {
  accidents: {
    label: 'Accidentes',
    color: 'hsl(var(--chart-1))',
  },
  absenteeism: {
    label: 'Ausentismo',
    color: 'hsl(var(--chart-2))',
  },
  disabilities: {
    label: 'Incapacidades',
    color: 'hsl(var(--chart-3))',
  },
} satisfies ChartConfig;

interface OverviewChartProps {
    data: any[];
    isLoading?: boolean;
}

export function OverviewChart({ data, isLoading = false }: OverviewChartProps) {
  if (isLoading) {
    return (
      <Card className="w-full">
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </CardHeader>
        <CardContent>
           <Skeleton className="min-h-[350px] w-full" />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className='font-headline'>Estadísticas Mensuales</CardTitle>
        <CardDescription>Resumen de indicadores clave durante el último año.</CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ChartContainer config={chartConfig} className="min-h-[350px] w-full">
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={data}>
                <XAxis
                  dataKey="month"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}`}
                />
                <Tooltip
                  cursor={{ fill: 'hsl(var(--muted))' }}
                  content={<ChartTooltipContent />}
                />
                <Legend />
                <Bar dataKey="accidents" fill="var(--color-accidents)" radius={[4, 4, 0, 0]} name="Accidentes" />
                <Bar dataKey="absenteeism" fill="var(--color-absenteeism)" radius={[4, 4, 0, 0]} name="Ausentismo" />
                <Bar dataKey="disabilities" fill="var(--color-disabilities)" radius={[4, 4, 0, 0]} name="Incapacidades" />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <div className="flex min-h-[350px] w-full items-center justify-center text-center">
            <div>
              <p className="text-muted-foreground">No hay datos de novedades para mostrar en el gráfico.</p>
              <p className="text-sm text-muted-foreground">Registre eventos para comenzar a ver las estadísticas.</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
