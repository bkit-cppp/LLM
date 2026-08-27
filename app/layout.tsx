import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LLM Quest – Trò chơi Bài 3',
  description: 'Bốn vòng tương tác giúp học sinh khám phá Transformer, ML–NLP–LLM, giới hạn của AI và cách viết prompt tốt.',
  openGraph: {
    title: 'LLM Quest – Trò chơi Bài 3',
    description: 'Chinh phục 4 vòng thử thách về mô hình ngôn ngữ lớn.',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi"><body>{children}</body></html>;
}
