"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Copy, Save } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { LOCAL_STORAGE_HISTORY_KEY } from '@/lib/constants';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

type HistoryItem = { content: string; date: string };
type Language = 'ru-RU' | 'en-US';

export default function VoiceInputPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [language, setLanguage] = useState<Language>('ru-RU');
  const [history, setHistory] = useLocalStorage<HistoryItem[]>(LOCAL_STORAGE_HISTORY_KEY, []);
  const { toast } = useToast();

  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast({
        title: "Ошибка",
        description: "Ваш браузер не поддерживает распознавание речи.",
        variant: "destructive"
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setTranscript(prev => prev + finalTranscript);
    };

    recognition.onerror = (event) => {
      toast({
        title: "Ошибка распознавания",
        description: `Произошла ошибка: ${event.error}`,
        variant: "destructive"
      });
      setIsRecording(false);
    };
    
    recognition.onend = () => {
      // The onend event can fire for various reasons. 
      // We only want to restart it if we are still in the "isRecording" state.
      if (recognitionRef.current && isRecording) {
        recognition.start();
      }
    };
    
    recognitionRef.current = recognition;

    // Cleanup function to stop recognition when component unmounts or language changes
    return () => {
      recognitionRef.current?.stop();
    };
  }, [toast, language, isRecording]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      navigator.mediaDevices.getUserMedia({ audio: true }).then(() => {
        setTranscript(''); // Clear previous transcript
        recognitionRef.current?.start();
        setIsRecording(true);
      }).catch(err => {
        toast({
          title: "Ошибка доступа к микрофону",
          description: "Пожалуйста, разрешите доступ к микрофону.",
          variant: "destructive"
        });
      });
    }
  };

  const handleCopy = useCallback(() => {
    if (transcript) {
      navigator.clipboard.writeText(transcript);
      toast({ title: "Текст скопирован" });
    }
  }, [transcript, toast]);

  const handleSave = useCallback(() => {
    if (transcript.trim()) {
      const newItem: HistoryItem = {
        content: transcript.trim(),
        date: new Date().toISOString()
      };
      setHistory([newItem, ...history]);
      toast({ title: "Сохранено в историю" });
    }
  }, [transcript, history, setHistory, toast]);

  return (
    <div className="container mx-auto grid gap-8">
      <header>
        <h1 className="text-3xl font-bold">Голосовой ввод</h1>
        <p className="text-muted-foreground">Преобразуйте вашу речь в текст в реальном времени.</p>
      </header>
      
      <Card>
        <CardHeader>
           <div>
            <CardTitle>Транскрипция</CardTitle>
            <CardDescription>
              {isRecording ? "Идет запись..." : "Нажмите, чтобы начать запись"}
            </CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <RadioGroup
              defaultValue="ru-RU"
              onValueChange={(value: Language) => setLanguage(value)}
              className="flex items-center gap-4"
              disabled={isRecording}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="ru-RU" id="ru-RU" />
                <Label htmlFor="ru-RU">Русский</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="en-US" id="en-US" />
                <Label htmlFor="en-US">English</Label>
              </div>
            </RadioGroup>
            <Button onClick={toggleRecording} size="lg" className="w-32">
              {isRecording ? <MicOff className="mr-2" /> : <Mic className="mr-2" />}
              {isRecording ? 'Стоп' : 'Старт'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Здесь появится распознанный текст..."
            value={transcript}
            readOnly
            className="min-h-[300px] text-base bg-secondary/30"
          />
          <div className="flex flex-wrap gap-2 mt-4">
            <Button onClick={handleCopy} disabled={!transcript}><Copy className="mr-2" />Копировать</Button>
            <Button onClick={handleSave} disabled={!transcript} variant="outline"><Save className="mr-2" />Сохранить</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
