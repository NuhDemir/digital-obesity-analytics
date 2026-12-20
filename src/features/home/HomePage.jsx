import React, { useEffect } from "react";
import { useStudy } from "@/features/study";
import { useReveal } from "@/shared/hooks";
import { DataState, Skeleton } from "@/shared/ui";
import { Hero } from "./sections/Hero/Hero";
import { Contents } from "./sections/Contents/Contents";
import { ColdOpen } from "./sections/ColdOpen/ColdOpen";
import { Concept } from "./sections/Concept/Concept";
import { DayDial } from "./sections/DayDial/DayDial";
import { Mechanisms } from "./sections/Mechanisms/Mechanisms";
import { Method } from "./sections/Method/Method";
import { Findings } from "./sections/Findings/Findings";
import { Results } from "./sections/Results/Results";
import { Myths } from "./sections/Myths/Myths";
import { Diet } from "./sections/Diet/Diet";
import { Closing } from "./sections/Closing/Closing";

/** Veriye bağlı bölümler; sıra = anlatı sırası (bkz. shared/config/chapters.js). */
const STORY = [ColdOpen, Concept, DayDial, Mechanisms, Method, Findings, Results, Myths, Diet, Closing];

export default function HomePage() {
  const { study, isLoading, error, retry } = useStudy();
  useReveal([!!study]);

  useEffect(() => {
    document.title = "Dijital Obezite — 243 öğrenci, 7 saat ekran, bir soru";
  }, []);

  return (
    <>
      <Hero s={study} />
      <Contents />
      {study ? (
        STORY.map((Section, i) => <Section key={i} s={study} />)
      ) : (
        <section className="sec">
          <div className="wrap">
            <DataState isLoading={isLoading} error={error} retry={retry}>
              <Skeleton />
            </DataState>
          </div>
        </section>
      )}
    </>
  );
}
