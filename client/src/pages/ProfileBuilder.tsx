import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, Upload, Plus, Trash2, Eye, Save, LayoutTemplate } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export function ProfileBuilder() {
  const { toast } = useToast();
  const [skills, setSkills] = useState(["Strategic Planning", "Financial Analysis", "Market Research"]);
  const [newSkill, setNewSkill] = useState("");

  const addSkill = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && newSkill.trim()) {
      e.preventDefault();
      if (!skills.includes(newSkill.trim())) {
        setSkills([...skills, newSkill.trim()]);
      }
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handleSave = () => {
    toast({
      title: "Profile Saved",
      description: "Your public booking page has been updated.",
    });
  };

  return (
    <div className="min-h-screen bg-muted/20 pb-20">
      {/* Header */}
      <header className="bg-background border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <Link href="/dashboard">
              <Button variant="ghost" size="sm">Back</Button>
            </Link>
            <h1 className="font-heading font-semibold text-lg">Page Builder</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/p/johndoe">
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-2" /> View Live Page
              </Button>
            </Link>
            <Button size="sm" onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" /> Publish Changes
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Settings Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Page Settings</CardTitle>
                <CardDescription>Customize how your page looks.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Page URL</Label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-muted-foreground text-sm">
                      bookglobal.com/p/
                    </span>
                    <Input className="rounded-l-none" defaultValue="johndoe" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Theme Color</Label>
                  <div className="flex gap-2">
                    {["bg-blue-600", "bg-purple-600", "bg-emerald-600", "bg-rose-600", "bg-slate-900"].map((color, i) => (
                      <div key={i} className={`h-8 w-8 rounded-full cursor-pointer ring-offset-2 hover:ring-2 ${color} ${i===0 ? 'ring-2 ring-primary' : ''}`} />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ad Components</CardTitle>
                <CardDescription>Toggle sections to display.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: "Hero Banner", active: true },
                  { label: "About / Bio", active: true },
                  { label: "Skills / Expertise", active: true },
                  { label: "Portfolio Gallery", active: false },
                  { label: "Testimonials", active: true },
                  { label: "Services List", active: true },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-lg transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <LayoutTemplate className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    {item.active && <Check className="h-4 w-4 text-primary" />}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Editor Area */}
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="content" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="content">Content & Resume</TabsTrigger>
                <TabsTrigger value="design">Design & Cover</TabsTrigger>
              </TabsList>
              
              <TabsContent value="content" className="space-y-6 mt-6">
                {/* Hero Section */}
                <Card>
                  <CardHeader>
                    <CardTitle>Hero Section (The "Ad")</CardTitle>
                    <CardDescription>This is the first thing clients see. Make it catchy.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Headline</Label>
                      <Input defaultValue="Expert Business Strategy for Growing Startups" className="font-bold text-lg" />
                    </div>
                    <div className="space-y-2">
                      <Label>Sub-headline</Label>
                      <Textarea defaultValue="I help founders navigate the complex world of scaling operations and securing funding. Let's build your roadmap to success." />
                    </div>
                    <div className="space-y-2">
                      <Label>Call to Action Button</Label>
                      <Input defaultValue="Book a Free Discovery Call" />
                    </div>
                  </CardContent>
                </Card>

                {/* Resume / Bio Section */}
                <Card>
                  <CardHeader>
                    <CardTitle>Professional Bio</CardTitle>
                    <CardDescription>Your "Resume" summary.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-20 w-20">
                        <AvatarImage src="/placeholder-avatar.jpg" />
                        <AvatarFallback>JD</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-2">
                        <Button variant="outline" size="sm">
                          <Upload className="h-4 w-4 mr-2" /> Change Photo
                        </Button>
                        <p className="text-xs text-muted-foreground">Recommended: 400x400px</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>About Me</Label>
                      <Textarea 
                        className="min-h-[150px]" 
                        defaultValue="With over 10 years of experience in the startup ecosystem, I've helped 50+ companies raise over $100M in funding. My approach is data-driven, practical, and tailored to your specific market conditions. Previously, I was a VP of Operations at TechGiant and a Senior Analyst at FinanceCorp." 
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Skills Section */}
                <Card>
                  <CardHeader>
                    <CardTitle>Skills & Expertise</CardTitle>
                    <CardDescription>Add tags to highlight your capabilities.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2 mb-4">
                      {skills.map(skill => (
                        <Badge key={skill} variant="secondary" className="px-3 py-1 text-sm">
                          {skill}
                          <button onClick={() => removeSkill(skill)} className="ml-2 hover:text-destructive">
                            <XIcon className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="Type a skill and press Enter (e.g. 'Public Speaking')" 
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={addSkill}
                      />
                      <Button onClick={() => {
                        if (newSkill.trim()) {
                          if (!skills.includes(newSkill.trim())) {
                            setSkills([...skills, newSkill.trim()]);
                          }
                          setNewSkill("");
                        }
                      }}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="design" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Cover Image</CardTitle>
                    <CardDescription>Upload a background image for your header.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="border-2 border-dashed rounded-lg p-12 flex flex-col items-center justify-center text-center hover:bg-muted/50 transition-colors cursor-pointer">
                      <Upload className="h-10 w-10 text-muted-foreground mb-4" />
                      <h3 className="font-medium mb-1">Drop image here or click to upload</h3>
                      <p className="text-sm text-muted-foreground">1920x400 recommended</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 18 18" />
    </svg>
  )
}
