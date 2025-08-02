
"use client";

import { useState, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Copy, Trash2, CaseUpper, CaseLower, CaseSensitive, Pilcrow, Eraser, Search, Replace, Smile, Hash, X } from 'lucide-react';

export default function TextToolsPage() {
  const [text, setText] = useState('');
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const { toast } = useToast();

  const stats = useMemo(() => {
    const characters = text.length;
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const sentences = text.split(/[.!?]+/).filter(Boolean).length;
    const readingTime = Math.ceil(words / 225); // Average reading speed
    return { characters, words, sentences, readingTime };
  }, [text]);

  const specialChars = useMemo(() => {
    const chars = text.match(/[^a-zA-Z0-9а-яА-Я\s]/g) || [];
    return [...new Set(chars)].sort();
  }, [text]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text);
    toast({ title: "Текст скопирован" });
  }, [text, toast]);

  const handleClear = () => setText('');
  const handleFindAndReplace = () => {
    if (findText) {
      setText(text.replaceAll(findText, replaceText));
    }
  };

  const removeChar = (char: string) => {
    // Use a regex with the 'g' flag to replace all occurrences
    const regex = new RegExp(`\\${char}`, 'g');
    setText(prev => prev.replace(regex, ''));
  };
  
  const transformations = [
    { label: "В. РЕГИСТР", action: () => setText(text.toUpperCase()), icon: CaseUpper },
    { label: "н. регистр", action: () => setText(text.toLowerCase()), icon: CaseLower },
    { label: "Заглавные", action: () => setText(text.replace(/\b\w/g, char => char.toUpperCase())), icon: CaseSensitive },
    { label: "Строки", action: () => setText(text.replace(/^\s*[\r\n]/gm, '')), icon: Pilcrow },
    { label: "Пробелы", action: () => setText(text.replace(/\s+/g, ' ').trim()), icon: Eraser },
    { label: "Цифры", action: () => setText(text.replace(/[0-9]/g, '')), icon: Hash },
    { label: "Эмодзи", action: () => setText(text.replace(/([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g, '')), icon: Smile }
  ];


  return (
    <div className="container mx-auto grid gap-8">
      <header>
        <h1 className="text-3xl font-bold">Инструменты для текста</h1>
        <p className="text-muted-foreground">Набор утилит для обработки и анализа вашего текста.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          <Textarea
            placeholder="Вставьте ваш текст сюда..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[400px] text-base"
          />
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleCopy}><Copy className="mr-2" />Копировать</Button>
            <Button onClick={handleClear} variant="destructive"><Trash2 className="mr-2" />Очистить</Button>
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Статистика</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-muted-foreground">Символы</dt><dd className="font-bold text-lg">{stats.characters}</dd></div>
              <div><dt className="text-muted-foreground">Слова</dt><dd className="font-bold text-lg">{stats.words}</dd></div>
              <div><dt className="text-muted-foreground">Предложения</dt><dd className="font-bold text-lg">{stats.sentences}</dd></div>
              <div><dt className="text-muted-foreground">Чтение</dt><dd className="font-bold text-lg">~{stats.readingTime} мин.</dd></div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Поиск и замена</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Найти..." value={findText} onChange={e => setFindText(e.target.value)} className="pl-8"/>
              </div>
              <div className="relative">
                <Replace className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Заменить на..." value={replaceText} onChange={e => setReplaceText(e.target.value)} className="pl-8"/>
              </div>
              <Button onClick={handleFindAndReplace} className="w-full">Заменить все</Button>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Форматирование и очистка</CardTitle>
            <CardDescription>Примените быстрые преобразования к вашему тексту.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
            {transformations.map(t => (
                <Button key={t.label} onClick={t.action} variant="outline">
                    {t.icon && <t.icon className="mr-2 h-4 w-4"/>}
                    {t.label}
                </Button>
            ))}
        </CardContent>
      </Card>

      {specialChars.length > 0 && (
        <Card>
          <CardHeader>
              <CardTitle>Удаление спец. символов</CardTitle>
              <CardDescription>Нажмите на символ, чтобы удалить его из всего текста.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
              {specialChars.map(char => (
                  <Button key={char} onClick={() => removeChar(char)} variant="secondary" className="font-mono text-lg p-2 h-auto">
                      {char}
                      <X className="ml-2 h-4 w-4"/>
                  </Button>
              ))}
          </CardContent>
        </Card>
      )}

    </div>
  );
}

