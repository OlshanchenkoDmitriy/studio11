"use client";

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Copy, Trash2, Search } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { LOCAL_STORAGE_HISTORY_KEY } from '@/lib/constants';

type HistoryItem = { content: string; date: string };

export default function HistoryPage() {
  const [history, setHistory] = useLocalStorage<HistoryItem[]>(LOCAL_STORAGE_HISTORY_KEY, []);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const filteredHistory = useMemo(() => {
    if (!searchTerm) return history;
    return history.filter(item => 
      item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      new Date(item.date).toLocaleDateString('ru-RU').includes(searchTerm)
    );
  }, [history, searchTerm]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Текст скопирован" });
  };

  const handleDelete = (date: string) => {
    setHistory(history.filter(item => item.date !== date));
    toast({ title: "Запись удалена" });
  };
  
  const handleDeleteAll = () => {
    setHistory([]);
    toast({ title: "История очищена", variant: "destructive" });
  };


  return (
    <div className="container mx-auto grid gap-8">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">История</h1>
          <p className="text-muted-foreground">Просмотр и управление сохраненными текстами.</p>
        </div>
        {history.length > 0 && (
            <Button onClick={handleDeleteAll} variant="destructive">
                <Trash2 className="mr-2"/>
                Очистить всю историю
            </Button>
        )}
      </header>
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input 
          placeholder="Поиск по содержимому или дате..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {filteredHistory.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredHistory.map(item => (
            <Card key={item.date}>
              <CardHeader>
                <CardTitle className="text-sm font-normal text-muted-foreground">
                  {new Date(item.date).toLocaleString('ru-RU')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="line-clamp-4 text-sm mb-4">{item.content}</p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleCopy(item.content)}><Copy className="mr-2 h-4 w-4" />Копировать</Button>
                  <Button size="sm" variant="outline" onClick={() => handleDelete(item.date)}><Trash2 className="mr-2 h-4 w-4" />Удалить</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h2 className="text-xl font-semibold">История пуста</h2>
          <p className="text-muted-foreground">
            {searchTerm ? "Ничего не найдено по вашему запросу." : "Распознанные тексты будут сохранены здесь."}
          </p>
        </div>
      )}
    </div>
  );
}
