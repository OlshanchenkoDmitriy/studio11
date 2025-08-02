
"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Mic, MicOff, Copy, Save, Loader, Send, FileText } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { LOCAL_STORAGE_HISTORY_KEY, LOCAL_STORAGE_NOTES_KEY } from '@/lib/constants';
import { speechToText } from '@/ai/flows/speech-to-text';

type HistoryItem = { content: string; date: string };
type Note = { id: string; title: string; content: string; lastModified: number };

export default function VoiceInputPage() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [history, setHistory] = useLocalStorage<HistoryItem[]>(LOCAL_STORAGE_HISTORY_KEY, []);
  const [, setNotes] = useLocalStorage<Note[]>(LOCAL_STORAGE_NOTES_KEY, []);
  const { toast } = useToast();
  const router = useRouter();


  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        audioChunksRef.current = [];
        
        setIsProcessing(true);
        try {
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Audio = reader.result as string;
            const result = await speechToText({ audioDataUri: base64Audio });
            setTranscript(result.transcript);
            setIsProcessing(false);
          };
        } catch (error) {
            console.error(error);
            toast({
              title: "Ошибка распознавания",
              description: `Произошла ошибка при обработке аудио.`,
              variant: "destructive"
            });
            setIsProcessing(false);
        }
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
      setTranscript('');
    } catch (err) {
      toast({
        title: "Ошибка доступа к микрофону",
        description: "Пожалуйста, разрешите доступ к микрофону.",
        variant: "destructive"
      });
    }
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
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
      setHistory(prevHistory => [newItem, ...prevHistory]);
      toast({ title: "Сохранено в историю" });
    }
  }, [transcript, setHistory, toast]);

  const handleSendToEditor = useCallback(() => {
    if (!transcript.trim()) return;
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: transcript.substring(0, 30) || 'Новая заметка',
      content: transcript,
      lastModified: Date.now()
    };
    setNotes(prevNotes => [newNote, ...prevNotes]);
    router.push(`/editor?noteId=${newNote.id}`);

  }, [transcript, setNotes, router]);

  const handleSendToTools = useCallback(() => {
     if (!transcript.trim()) return;
     const encodedText = encodeURIComponent(transcript);
     router.push(`/text-tools?text=${encodedText}`);
  }, [transcript, router]);

  return (
    <div className="container mx-auto grid gap-8">
      <header>
        <h1 className="text-3xl font-bold">Голосовой ввод</h1>
        <p className="text-muted-foreground">Преобразуйте вашу речь в текст в реальном времени с поддержкой русского и английского языков.</p>
      </header>
      
      <Card>
        <CardHeader>
           <div>
            <CardTitle>Транскрипция</CardTitle>
            <CardDescription>
              {isRecording ? "Идет запись..." : isProcessing ? "Обработка..." : "Нажмите, чтобы начать запись"}
            </CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Button onClick={toggleRecording} size="lg" className="w-32" disabled={isProcessing}>
              {isProcessing ? <Loader className="animate-spin" /> : isRecording ? <MicOff className="mr-2" /> : <Mic className="mr-2" />}
              {isProcessing ? '...' : isRecording ? 'Стоп' : 'Старт'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Здесь появится распознанный текст..."
            value={transcript}
            readOnly={isProcessing || isRecording}
            onChange={(e) => setTranscript(e.target.value)}
            className="min-h-[300px] text-base bg-secondary/30"
          />
          <div className="flex flex-wrap gap-2 mt-4">
            <Button onClick={handleCopy} disabled={!transcript || isProcessing}><Copy className="mr-2" />Копировать</Button>
            <Button onClick={handleSave} disabled={!transcript || isProcessing} variant="outline"><Save className="mr-2" />Сохранить</Button>
            <Button onClick={handleSendToEditor} disabled={!transcript || isProcessing} variant="secondary"><FileText className="mr-2" />Открыть в редакторе</Button>
            <Button onClick={handleSendToTools} disabled={!transcript || isProcessing} variant="secondary"><Send className="mr-2" />Обработать</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
