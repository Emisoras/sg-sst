import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Activity, ShieldAlert, UserX, BarChart3, Loader2 } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

interface StatCardsProps {
  totalAccidents?: number;
  totalAbsenteeism?: number;
  totalDisabilities?: number;
  totalInspections?: number;
  isLoading?: boolean;
}

export function StatCards({
  totalAccidents,
  totalAbsenteeism,
  totalDisabilities,
  totalInspections,
  isLoading = false,
}: StatCardsProps) {
  
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-[100px]" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-1/2 mb-2" />
              <Skeleton className="h-3 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const stats = [
    {
      title: 'Total Accidentes',
      value: totalAccidents ?? 0,
      icon: ShieldAlert,
      description: 'Total de accidentes reportados este año',
    },
    {
      title: 'Total Ausentismo',
      value: `${totalAbsenteeism ?? 0} días`,
      icon: UserX,
      description: 'Total de días de ausencia este año',
    },
    {
      title: 'Total Incapacidades',
      value: `${totalDisabilities ?? 0} días`,
      icon: Activity,
      description: 'Total de días de incapacidad este año',
    },
    {
      title: 'Total Inspecciones',
      value: totalInspections ?? 0,
      icon: BarChart3,
      description: 'Total de inspecciones realizadas',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
