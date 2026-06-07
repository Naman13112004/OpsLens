"use client";

import { useEffect, useState } from "react";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Sun, ThermometerSun, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function WeatherWidget() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const res = await fetch("/api/external/weather");
        const json = await res.json();
        
        if (!res.ok) {
          setError(json.error || "Failed to fetch weather");
        } else {
          setData(json);
        }
      } catch {
        setError("Network error");
      } finally {
        setIsLoading(false);
      }
    }

    fetchWeather();
  }, []);

  if (error) {
    return (
      <Card className="border-border/60 bg-muted/20">
        <CardContent className="p-6 text-center text-sm text-muted-foreground">
          Weather currently unavailable
        </CardContent>
      </Card>
    );
  }

  if (isLoading || !data) {
    return (
      <Card className="border-border/60 animate-pulse bg-muted/20">
        <CardContent className="h-28" />
      </Card>
    );
  }

  const getWeatherIcon = (id: number) => {
    if (id >= 200 && id < 300) return <CloudLightning className="w-8 h-8 text-amber-500" />;
    if (id >= 300 && id < 400) return <CloudDrizzle className="w-8 h-8 text-blue-400" />;
    if (id >= 500 && id < 600) return <CloudRain className="w-8 h-8 text-blue-500" />;
    if (id >= 600 && id < 700) return <CloudSnow className="w-8 h-8 text-sky-300" />;
    if (id >= 700 && id < 800) return <CloudFog className="w-8 h-8 text-slate-400" />;
    if (id === 800) return <Sun className="w-8 h-8 text-amber-400" />;
    return <Cloud className="w-8 h-8 text-slate-400" />;
  };

  return (
    <Card className="border-border/60 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
        {getWeatherIcon(data.weather[0].id)}
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5" />
          {data.name}, {data.sys.country}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-3">
          <div className="text-3xl font-bold tracking-tighter">
            {Math.round(data.main.temp)}°C
          </div>
          <div className="flex flex-col pb-1">
            <span className="text-sm font-medium capitalize">
              {data.weather[0].description}
            </span>
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <ThermometerSun className="w-3 h-3" />
              H:{Math.round(data.main.temp_max)}° L:{Math.round(data.main.temp_min)}°
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
