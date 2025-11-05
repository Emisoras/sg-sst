export const monthlyStats = [
    { month: "Jan", accidents: 1, absenteeism: 5, disabilities: 2 },
    { month: "Feb", accidents: 0, absenteeism: 3, disabilities: 1 },
    { month: "Mar", accidents: 2, absenteeism: 7, disabilities: 3 },
    { month: "Apr", accidents: 1, absenteeism: 4, disabilities: 2 },
    { month: "May", accidents: 0, absenteeism: 2, disabilities: 0 },
    { month: "Jun", accidents: 0, absenteeism: 5, disabilities: 1 },
    { month: "Jul", accidents: 1, absenteeism: 6, disabilities: 2 },
    { month: "Aug", accidents: 0, absenteeism: 3, disabilities: 1 },
    { month: "Sep", accidents: 1, absenteeism: 5, disabilities: 2 },
    { month: "Oct", accidents: 0, absenteeism: 2, disabilities: 0 },
    { month: "Nov", accidents: 0, absenteeism: 4, disabilities: 1 },
    { month: "Dec", accidents: 1, absenteeism: 6, disabilities: 2 },
  ];
  
  export const totalStats = monthlyStats.reduce(
    (acc, month) => {
      acc.accidents += month.accidents;
      acc.absenteeism += month.absenteeism;
      acc.disabilities += month.disabilities;
      return acc;
    },
    { accidents: 0, absenteeism: 0, disabilities: 0 }
  );
  
  export const inspections = [
      {
          id: "INS-001",
          type: "Planned Safety",
          date: "2024-05-10",
          responsible: "John Doe",
          status: "con hallazgos",
      },
      {
          id: "INS-002",
          type: "Fire Extinguishers",
          date: "2024-05-15",
          responsible: "Jane Smith",
          status: "cerrada",
      },
      {
          id: "INS-003",
          type: "First Aid Kits",
          date: "2024-05-20",
          responsible: "John Doe",
          status: "pendiente",
      },
      {
          id: "INS-004",
          type: "Workplace Conditions",
          date: "2024-04-28",
          responsible: "Peter Jones",
          status: "cerrada",
      },
  ];
  
  export const totalInspections = inspections.length;
  