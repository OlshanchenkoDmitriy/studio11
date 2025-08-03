
"use client";

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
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
  const [, setHistory] = useLocalStorage<HistoryItem[]>(LOCAL_STORAGE_HISTORY_KEY, []);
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
    <div className="container mx-auto flex flex-col items-center justify-center gap-8 text-center">
      <header className="flex flex-col items-center gap-2 pt-8">
        <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
          Голосовой ввод
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Нажмите на кнопку и начните говорить. Ваша речь будет преобразована в текст с поддержкой русского и английского языков.
        </p>
      </header>

      <div className="w-full max-w-2xl space-y-6">
        <Button 
          onClick={toggleRecording} 
          size="lg" 
          className="w-24 h-24 rounded-full shadow-lg data-[recording=true]:bg-destructive"
          disabled={isProcessing}
          data-recording={isRecording}
        >
          {isProcessing 
            ? <Loader className="animate-spin h-10 w-10" /> 
            : <Mic className="h-10 w-10" />
          }
        </Button>

        <Card className="text-left">
          <CardContent className="p-4">
            <Textarea
              placeholder={
                isRecording 
                ? "Идет запись..." 
                : isProcessing 
                ? "Обработка аудио..." 
                : "Здесь появится распознанный текст..."
              }
              value={transcript}
              readOnly={isProcessing || isRecording}
              onChange={(e) => setTranscript(e.target.value)}
              className="min-h-[200px] text-base border-0 focus-visible:ring-0 resize-none p-0 bg-transparent"
            />
          </CardContent>
        </Card>

        {transcript && (
          <div className="flex flex-wrap gap-2 justify-center">
            <Button onClick={handleCopy} disabled={!transcript || isProcessing}><Copy className="mr-2" />Копировать</Button>
            <Button onClick={handleSave} disabled={!transcript || isProcessing} variant="outline"><Save className="mr-2" />Сохранить</Button>
            <Button onClick={handleSendToEditor} disabled={!transcript || isProcessing} variant="secondary"><FileText className="mr-2" />Открыть в редакторе</Button>
            <Button onClick={handleSendToTools} disabled={!transcript || isProcessing} variant="secondary"><Send className="mr-2" />Обработать</Button>
          </div>
        )}
      </div>
    </div>
  );
}
