
"use client";

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Copy, Trash2, PlusCircle, FontSize } from 'lucide-react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { LOCAL_STORAGE_NOTES_KEY } from '@/lib/constants';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Slider } from '@/components/ui/slider';

type Note = { id: string; title: string; content: string; lastModified: number };

export default function EditorPage() {
  const [notes, setNotes] = useLocalStorage<Note[]>(LOCAL_STORAGE_NOTES_KEY, []);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [editorContent, setEditorContent] = useState('');
  const [fontSize, setFontSize] = useState(16);
  const { toast } = useToast();

  const activeNote = notes.find(note => note.id === activeNoteId);

  useEffect(() => {
    if (notes.length > 0 && !activeNoteId) {
      // Find the most recently modified note and set it as active
      setActiveNoteId(notes.sort((a,b) => b.lastModified - a.lastModified)[0].id);
    } else if (notes.length === 0) {
      setActiveNoteId(null);
    }
  }, [notes, activeNoteId]);

  useEffect(() => {
    const currentNote = notes.find(note => note.id === activeNoteId);
    setEditorContent(currentNote?.content || '');
  }, [activeNoteId, notes]);

  useEffect(() => {
    const handler = setTimeout(() => {
        // Only update if there's an active note and the content has actually changed
        const currentNote = notes.find(note => note.id === activeNoteId);
        if (currentNote && editorContent !== currentNote.content) {
            setNotes(prevNotes => 
              prevNotes.map(note =>
                note.id === activeNoteId
                  ? { ...note, content: editorContent, title: note.title || 'Новая заметка', lastModified: Date.now() }
                  : note
              )
            );
        }
    }, 500);

    return () => clearTimeout(handler);
  // This useEffect should ONLY depend on the content being edited and the active note ID.
  // notes and setNotes were causing the infinite loop.
  }, [editorContent, activeNoteId]);


  const createNewNote = () => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: 'Новая заметка',
      content: '',
      lastModified: Date.now()
    };
    setNotes(prevNotes => [newNote, ...prevNotes]);
    setActiveNoteId(newNote.id);
  };

  const deleteNote = (noteId: string) => {
    setNotes(notes.filter(note => note.id !== noteId));
    if (activeNoteId === noteId) {
      const remainingNotes = notes.filter(note => note.id !== noteId);
      const newActiveNote = remainingNotes.sort((a,b) => b.lastModified - a.lastModified)[0];
      setActiveNoteId(newActiveNote ? newActiveNote.id : null);
    }
  };

  const handleCopy = useCallback(() => {
    if(editorContent) {
      navigator.clipboard.writeText(editorContent);
      toast({ title: "Текст заметки скопирован" });
    }
  }, [editorContent, toast]);

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <aside className="w-64 border-r bg-card p-2 flex flex-col">
        <div className="p-2 flex justify-between items-center">
            <h2 className="text-lg font-semibold">Заметки</h2>
            <Button variant="ghost" size="icon" onClick={createNewNote}><PlusCircle className="h-5 w-5"/></Button>
        </div>
        <ScrollArea className="flex-1">
          {notes.sort((a,b) => b.lastModified - a.lastModified).map(note => (
            <div key={note.id} className={`p-2 rounded-md cursor-pointer hover:bg-secondary ${activeNoteId === note.id ? 'bg-secondary' : ''}`}
              onClick={() => setActiveNoteId(note.id)}>
              <h3 className="font-medium truncate">{note.title || "Без названия"}</h3>
              <p className="text-xs text-muted-foreground truncate">{note.content.substring(0, 40) || 'Пустая заметка'}</p>
            </div>
          ))}
        </ScrollArea>
      </aside>

      <main className="flex-1 flex flex-col">
        {activeNote ? (
          <>
            <header className="p-4 border-b flex items-center justify-between gap-4">
              <input
                value={activeNote.title}
                onChange={(e) => setNotes(notes.map(n => n.id === activeNoteId ? {...n, title: e.target.value, lastModified: Date.now()} : n))}
                className="text-2xl font-bold bg-transparent outline-none w-full"
              />
              <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" onClick={handleCopy}><Copy/></Button>
                 <Button variant="ghost" size="icon" onClick={() => deleteNote(activeNote.id)}><Trash2/></Button>
              </div>
            </header>
            <div className="p-4 flex-1 relative">
                <Textarea
                    placeholder="Начните писать..."
                    value={editorContent}
                    onChange={e => setEditorContent(e.target.value)}
                    className="w-full h-full resize-none border-0 focus-visible:ring-0 p-0 text-base"
                    style={{ fontSize: `${fontSize}px` }}
                />
            </div>
            <footer className="p-4 border-t flex items-center gap-4">
                <FontSize />
                <Slider
                    defaultValue={[16]}
                    max={32}
                    min={12}
                    step={1}
                    onValueChange={(value) => setFontSize(value[0])}
                    className="w-48"
                />
            </footer>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <h2 className="text-2xl font-semibold">Выберите заметку или создайте новую</h2>
            <p className="text-muted-foreground">Начните свой творческий процесс.</p>
            <Button onClick={createNewNote} className="mt-4"><PlusCircle className="mr-2"/>Создать заметку</Button>
          </div>
        )}
      </main>
    </div>
  );
}
