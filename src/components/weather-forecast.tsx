import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { ArrowDown, ArrowUp, Calendar, Droplets, Wind } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { ForecastData } from "@/api/types";
import { WeatherIcon } from "./weather-icon";
import { useSettings } from "@/context/settings-provider";
import { cn } from "@/lib/utils";

interface WeatherForecastProps {
  data: ForecastData;
}

interface DailyForecast {
  date: number;
  temp_min: number;
  temp_max: number;
  temp_sum: number;
  temp_count: number;
  humidity: number;
  wind: number;
  weather: {
    id: number;
    main: string;
    description: string;
    icon: string;
  };
}

const TABLE_COLUMNS =
  "@[35rem]/forecast:grid-cols-[minmax(0,1fr)_3.25rem_7.75rem_4.25rem_5.5rem] @[44rem]/forecast:grid-cols-[minmax(0,1fr)_5rem_10rem_6rem_6.75rem]";

const METRIC =
  "flex min-w-0 items-center justify-center gap-1.5 px-1 @[35rem]/forecast:py-1";

const METRIC_LABEL =
  "text-[0.6875rem] font-normal text-muted-foreground @[35rem]/forecast:sr-only";

export function WeatherForecast({ data }: Readonly<WeatherForecastProps>) {
  const { formatTemperature } = useSettings();

  // Agrupa o clima por dia e pega a temp min/max para o dia
  const dailyForecasts = data.list.reduce(
    (acc, forecast) => {
      const date = format(new Date(forecast.dt * 1000), "yyyy-MM-dd");

      if (!acc[date]) {
        acc[date] = {
          temp_min: forecast.main.temp_min,
          temp_max: forecast.main.temp_max,
          temp_sum: forecast.main.temp,
          temp_count: 1,
          humidity: forecast.main.humidity,
          wind: forecast.wind.speed,
          weather: forecast.weather[0],
          date: forecast.dt,
        };
      } else {
        acc[date].temp_min = Math.min(
          acc[date].temp_min,
          forecast.main.temp_min,
        );
        acc[date].temp_max = Math.max(
          acc[date].temp_max,
          forecast.main.temp_max,
        );
        acc[date].temp_sum += forecast.main.temp;
        acc[date].temp_count += 1;
      }

      return acc;
    },
    {} as Record<string, DailyForecast>,
  );

  // Pega os próximos 5 dias
  const nextDays = Object.values(dailyForecasts).slice(1, 6);

  // Formata a temperatura
  const formatTemp = (temp: number) =>
    formatTemperature(temp, { withUnit: true });

  return (
    <div className="@container/forecast h-full">
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-base">
            <Calendar className="h-5 w-5 text-primary" />
            Clima para os próximos dias
          </CardTitle>
        </CardHeader>
        <CardContent className="@max-[35rem]/forecast:px-3">
          <div
            aria-hidden="true"
            className={cn(
              "hidden border-b pb-2 text-center text-xs font-medium text-muted-foreground @[35rem]/forecast:grid",
              TABLE_COLUMNS,
            )}
          >
            <span className="text-left">Dia</span>
            <span>Média</span>
            <span>Mín / Máx</span>
            <span>Umidade</span>
            <span>Vento</span>
          </div>

          <ul className="space-y-4 @[35rem]/forecast:space-y-0 @[35rem]/forecast:divide-y">
            {nextDays.map((day) => (
              <li
                key={day.date}
                className={cn(
                  "grid grid-cols-[minmax(0,1fr)_auto] items-center overflow-hidden rounded-2xl border bg-linear-to-t from-accent via-card to-muted dark:from-[#231a42] dark:via-[#20183f] dark:to-[#221a44]",
                  "@[35rem]/forecast:overflow-visible @[35rem]/forecast:rounded-none @[35rem]/forecast:border-x-0 @[35rem]/forecast:border-t-0 @[35rem]/forecast:bg-none @[35rem]/forecast:py-3 @[35rem]/forecast:last:border-b-0 @[35rem]/forecast:last:pb-0",
                  TABLE_COLUMNS,
                )}
              >
                <div
                  className="flex min-w-0 items-center gap-2 p-3 @[21rem]/forecast:gap-3 @[21rem]/forecast:py-4 @[21rem]/forecast:px-1 
                @[35rem]/forecast:gap-2 @[35rem]/forecast:p-0"
                >
                  <WeatherIcon
                    code={day.weather.icon.replace("n", "d")}
                    label={day.weather.description}
                    className="h-10 w-10 shrink-0 @[21rem]/forecast:h-12 @[21rem]/forecast:w-12 @[35rem]/forecast:h-10 @[35rem]/forecast:w-10 @[44rem]/forecast:h-12 @[44rem]/forecast:w-12"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold capitalize @[21rem]/forecast:text-base @[35rem]/forecast:text-sm @[35rem]/forecast:font-medium">
                      {format(new Date(day.date * 1000), "EEE, d MMM", {
                        locale: ptBR,
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {day.weather.description}
                    </p>
                  </div>
                </div>

                <p
                  className="pr-3 text-2xl font-bold @[21rem]/forecast:pr-4 @[21rem]/forecast:text-2xl @[35rem]/forecast:pr-0 @[35rem]/forecast:text-center @[35rem]/forecast:text-base @[44rem]/forecast:text-lg"
                  title="Temperatura média do dia"
                >
                  <span className="sr-only">Temperatura média </span>
                  {formatTemp(day.temp_sum / day.temp_count)}
                </p>

                <dl
                  className="col-span-2 grid grid-cols-[1.45fr_1fr_1.1fr] divide-x border-t  py-3 text-xs 
                font-medium dark:bg-[#251b49] @[21rem]/forecast:text-xs @[35rem]/forecast:text-sm @[35rem]/forecast:contents"
                >
                  <div className={cn(METRIC, "@[35rem]/forecast:border-l")}>
                    <div>
                      <dt className={METRIC_LABEL}>Mín / Máx</dt>
                      <dd className="flex items-center gap-2 whitespace-nowrap">
                        <span className="flex items-center text-blue-500">
                          <ArrowDown
                            className="h-3.5 w-3.5 @[35rem]/forecast:block"
                            aria-hidden="true"
                          />
                          <span className="sr-only">Mínima </span>
                          {formatTemp(day.temp_min)}
                        </span>
                        <span className="flex items-center text-red-500 border-l pl-1 lg:pl-2">
                          <ArrowUp
                            className="h-3.5 w-3.5 @[35rem]/forecast:block"
                            aria-hidden="true"
                          />
                          <span className="sr-only">Máxima </span>
                          {formatTemp(day.temp_max)}
                        </span>
                      </dd>
                    </div>
                  </div>

                  <div className={METRIC}>
                    <Droplets
                      className="hidden h-4 w-4 shrink-0 text-blue-500 @[35rem]/forecast:block"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className={METRIC_LABEL}>Umidade</dt>
                      <dd>{day.humidity}%</dd>
                    </div>
                  </div>

                  <div className={METRIC}>
                    <Wind
                      className="hidden h-4 w-4 shrink-0 text-blue-500 @[35rem]/forecast:block"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className={METRIC_LABEL}>Vento</dt>
                      <dd className="whitespace-nowrap">{day.wind}m/s</dd>
                    </div>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
