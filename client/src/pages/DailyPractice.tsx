import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function DailyPractice() {
  const [currentDay, setCurrentDay] = useState(1);
  const [selectedPhase, setSelectedPhase] = useState<1 | 2 | 3>(1);

  // Fetch prompts for the current day
  const { data: dailyPrompts, isLoading: loadingDaily } = trpc.mindfulness.getDailyPrompt.useQuery({ day: currentDay });
  
  // Fetch prompts by phase
  const { data: phasePrompts, isLoading: loadingPhase } = trpc.mindfulness.getPhasePrompts.useQuery({ phase: selectedPhase });

  const contextPrompt = dailyPrompts?.find(p => p.promptType === "context_dependent");
  const journalPrompt = dailyPrompts?.find(p => p.promptType === "dynamic_journal");
  const emotionalPrompt = dailyPrompts?.find(p => p.promptType === "emotional_checkin");
  const creativePrompt = dailyPrompts?.find(p => p.promptType === "creative_activity");

  const phase = Math.ceil(currentDay / 28);
  const phaseNames = ["Foundation & Awareness", "Integration & Practice", "Mastery & Transformation"];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex h-20 items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <h1 className="font-serif text-2xl font-bold">Daily Practice</h1>
          <div className="w-24" /> {/* Spacer for centering */}
        </div>
      </header>

      <main className="container py-12">
        {/* Journey Progress */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-6 py-3 text-sm font-medium text-accent">
            <Calendar className="h-4 w-4" />
            Day {currentDay} of 84 • Phase {phase}: {phaseNames[phase - 1]}
          </div>
          
          <div className="mt-6 flex justify-center gap-2">
            {[...Array(84)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentDay(i + 1)}
                className={`h-2 w-2 rounded-full transition-all ${
                  i + 1 === currentDay
                    ? "bg-accent w-8"
                    : i + 1 < currentDay
                    ? "bg-accent/40"
                    : "bg-border"
                }`}
                title={`Day ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {loadingDaily ? (
          <div className="text-center py-12">
            <Sparkles className="h-8 w-8 animate-spin mx-auto text-accent" />
            <p className="mt-4 text-muted-foreground">Loading today's practice...</p>
          </div>
        ) : (
          <Tabs defaultValue="context" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="context">Reflection</TabsTrigger>
              <TabsTrigger value="journal">Journal</TabsTrigger>
              <TabsTrigger value="emotional">Emotional</TabsTrigger>
              <TabsTrigger value="creative">Creative</TabsTrigger>
            </TabsList>

            {/* Context-Dependent Prompts */}
            <TabsContent value="context" className="mt-8">
              {contextPrompt ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif text-3xl">{contextPrompt.title}</CardTitle>
                    <CardDescription className="text-base">{contextPrompt.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {contextPrompt.intro && (
                      <p className="text-muted-foreground italic">{contextPrompt.intro}</p>
                    )}

                    <Separator />

                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">Morning Reflection</h3>
                      {contextPrompt.prompt1 && <p className="text-foreground/90">{contextPrompt.prompt1}</p>}
                      {contextPrompt.prompt2 && <p className="text-foreground/90 mt-2">{contextPrompt.prompt2}</p>}
                    </div>

                    {contextPrompt.prompt3 && (
                      <>
                        <Separator />
                        <div className="space-y-4">
                          <h3 className="font-semibold text-lg">Mid-Day Check-In</h3>
                          <p className="text-foreground/90">{contextPrompt.prompt3}</p>
                        </div>
                      </>
                    )}

                    {(contextPrompt.reflection1 || contextPrompt.reflection2 || contextPrompt.reflection3) && (
                      <>
                        <Separator />
                        <div className="space-y-4">
                          <h3 className="font-semibold text-lg">Evening Reflection</h3>
                          {contextPrompt.reflection1 && <p className="text-foreground/90">{contextPrompt.reflection1}</p>}
                          {contextPrompt.reflection2 && <p className="text-foreground/90 mt-2">{contextPrompt.reflection2}</p>}
                          {contextPrompt.reflection3 && <p className="text-foreground/90 mt-2">{contextPrompt.reflection3}</p>}
                        </div>
                      </>
                    )}

                    {(contextPrompt.deepQuestion1 || contextPrompt.deepQuestion2) && (
                      <>
                        <Separator />
                        <div className="space-y-4">
                          <h3 className="font-semibold text-lg">Deep Questions</h3>
                          {contextPrompt.deepQuestion1 && <p className="text-foreground/90">{contextPrompt.deepQuestion1}</p>}
                          {contextPrompt.deepQuestion2 && <p className="text-foreground/90 mt-2">{contextPrompt.deepQuestion2}</p>}
                        </div>
                      </>
                    )}

                    {(contextPrompt.actionQuestion1 || contextPrompt.actionQuestion2) && (
                      <>
                        <Separator />
                        <div className="space-y-4">
                          <h3 className="font-semibold text-lg">Integration</h3>
                          {contextPrompt.actionQuestion1 && <p className="text-foreground/90">{contextPrompt.actionQuestion1}</p>}
                          {contextPrompt.actionQuestion2 && <p className="text-foreground/90 mt-2">{contextPrompt.actionQuestion2}</p>}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">No reflection prompt available for Day {currentDay}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Journal Prompts */}
            <TabsContent value="journal" className="mt-8">
              {journalPrompt ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif text-3xl">{journalPrompt.title}</CardTitle>
                    <CardDescription className="text-base">{journalPrompt.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {journalPrompt.intro && (
                      <p className="text-muted-foreground italic">{journalPrompt.intro}</p>
                    )}

                    <Separator />

                    <div className="space-y-4">
                      {[journalPrompt.prompt1, journalPrompt.prompt2, journalPrompt.prompt3, 
                        journalPrompt.reflection1, journalPrompt.reflection2, journalPrompt.reflection3,
                        journalPrompt.deepQuestion1, journalPrompt.deepQuestion2,
                        journalPrompt.actionQuestion1, journalPrompt.actionQuestion2,
                        journalPrompt.practiceQuestion]
                        .filter(Boolean)
                        .map((prompt, index) => (
                          <div key={index} className="flex gap-3">
                            <span className="text-accent font-semibold">{index + 1}.</span>
                            <p className="text-foreground/90 flex-1">{prompt}</p>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">No journal prompts available for Day {currentDay}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Emotional Check-In */}
            <TabsContent value="emotional" className="mt-8">
              {emotionalPrompt ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif text-3xl">{emotionalPrompt.title}</CardTitle>
                    <CardDescription className="text-base">{emotionalPrompt.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {emotionalPrompt.intro && (
                      <p className="text-muted-foreground italic">{emotionalPrompt.intro}</p>
                    )}

                    {emotionalPrompt.emotions && (
                      <>
                        <Separator />
                        <div className="space-y-4">
                          <h3 className="font-semibold text-lg">Emotions to Explore</h3>
                          <div className="flex flex-wrap gap-2">
                            {emotionalPrompt.emotions.split("|").map((emotion, index) => (
                              <span key={index} className="px-3 py-1 rounded-full bg-accent/10 text-accent text-sm">
                                {emotion.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    <Separator />

                    <div className="space-y-4">
                      {[emotionalPrompt.prompt1, emotionalPrompt.prompt2, emotionalPrompt.prompt3, 
                        emotionalPrompt.reflection1, emotionalPrompt.reflection2, emotionalPrompt.reflection3,
                        emotionalPrompt.deepQuestion1, emotionalPrompt.deepQuestion2,
                        emotionalPrompt.actionQuestion1, emotionalPrompt.actionQuestion2]
                        .filter(Boolean)
                        .map((prompt, index) => (
                          <div key={index} className="flex gap-3">
                            <span className="text-accent font-semibold">{index + 1}.</span>
                            <p className="text-foreground/90 flex-1">{prompt}</p>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">No emotional check-in available for Day {currentDay}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Creative Activity */}
            <TabsContent value="creative" className="mt-8">
              {creativePrompt ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif text-3xl">{creativePrompt.title}</CardTitle>
                    <CardDescription className="text-base">{creativePrompt.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {creativePrompt.intro && (
                      <p className="text-muted-foreground italic">{creativePrompt.intro}</p>
                    )}

                    <Separator />

                    <div className="space-y-4">
                      {[creativePrompt.prompt1, creativePrompt.prompt2, creativePrompt.prompt3, 
                        creativePrompt.reflection1, creativePrompt.reflection2, creativePrompt.reflection3,
                        creativePrompt.deepQuestion1, creativePrompt.deepQuestion2,
                        creativePrompt.actionQuestion1, creativePrompt.actionQuestion2,
                        creativePrompt.practiceQuestion]
                        .filter(Boolean)
                        .map((prompt, index) => (
                          <div key={index} className="flex gap-3">
                            <span className="text-accent font-semibold">{index + 1}.</span>
                            <p className="text-foreground/90 flex-1">{prompt}</p>
                          </div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">No creative activity available for Day {currentDay}</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </Tabs>
        )}

        {/* Navigation */}
        <div className="mt-12 flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentDay(Math.max(1, currentDay - 1))}
            disabled={currentDay === 1}
          >
            Previous Day
          </Button>
          <Button
            onClick={() => setCurrentDay(Math.min(84, currentDay + 1))}
            disabled={currentDay === 84}
          >
            Next Day
          </Button>
        </div>
      </main>
    </div>
  );
}
