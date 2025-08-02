"use client";

import { Music, Construction } from "lucide-react";

export default function SunoEditorPage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center h-full text-center">
      <div className="p-6 bg-primary/10 rounded-full mb-6">
        <Construction className="h-16 w-16 text-primary" />
      </div>
      <h1 className="text-4xl font-bold mb-2">SunoEditor</h1>
      <p className="text-2xl text-muted-foreground mb-4">Скоро появится</p>
      <div className="max-w-2xl text-center text-foreground/80">
        <p>
          Мы работаем над специализированным редактором для написания текстов песен.
        </p>
        <p className="mt-2">
          Он будет включать поддержку структурных тегов (например,{" "}
          <code className="font-code bg-muted px-1 rounded-sm">[Verse]</code>,{" "}
          <code className="font-code bg-muted px-1 rounded-sm">[Chorus]</code>),
          тегов стилей и анализатор структуры на базе AI для улучшения вашего
          творчества.
        </p>
      </div>
    </div>
  );
}
