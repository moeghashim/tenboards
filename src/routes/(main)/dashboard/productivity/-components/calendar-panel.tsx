import * as React from "react";

import { DashboardCard as Card, SectionHeader } from "@/components/blocks";
import { CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui-ext/calendar";

import { useDashboardData } from "./data-context";

export function CalendarPanel() {
  const day = useDashboardData().day;
  const today = day.date;
  const [date, setDate] = React.useState<string | null>(today);
  const [currentMonth, setCurrentMonth] = React.useState<string>(() => today.slice(0, 7));

  return (
    <Card className="w-full" density="compact">
      <SectionHeader title="Calendar" description={`Demo day · ${day.label}`} />
      <CardContent>
        <Calendar
          today={today}
          mode="single"
          value={date}
          onValueChange={(next) => {
            if (typeof next === "string" || next === null) setDate(next);
          }}
          month={currentMonth}
          onMonthChange={setCurrentMonth}
          fixedWeeks
          locale="en-GB"
          className="w-full p-0 [--cell-size:--spacing(9)]"
        />
      </CardContent>
    </Card>
  );
}
