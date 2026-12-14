import React from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';

interface Props {
  children?: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  declare props: Readonly<Props>;
  declare setState: (nextState: Partial<State>) => void;
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): State {
    const message = error instanceof Error ? error.message : String(error || 'Unexpected UI error');
    return { hasError: true, message };
  }

  componentDidCatch(error: unknown, info: { componentStack?: string }): void {
    console.error('Studio render error caught by ErrorBoundary:', error, info.componentStack);
  }

  private handleSoftRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  private handleResetHistoryAndReload = () => {
    try {
      window.localStorage.removeItem('lyrics_history');
    } catch {
      // Ignore storage access failures.
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="min-h-screen bg-[#111315] text-[#edf0f1] flex items-center justify-center p-6">
        <section className="max-w-lg w-full rounded-2xl border border-[#62676a] bg-gradient-to-b from-[#2b3032] to-[#171a1c] p-6 shadow-2xl space-y-4">
          <div className="flex items-center gap-3 text-[#e5c382]">
            <AlertTriangle size={24} className="shrink-0" />
            <h1 className="text-lg font-bold text-white">หน้าแสดงผลสะดุดชั่วคราว (กู้คืนได้ทันที)</h1>
          </div>
          <p className="text-sm text-[#c7ded4] leading-relaxed">
            ระบบตรวจพบข้อผิดพลาดระหว่างอัปเดตหน้าจอ จึงหยุดการแสดงผลไว้เพื่อป้องกันข้อมูลสูญหาย เนื้อเพลงและ API Key ของคุณยังปลอดภัยอยู่
          </p>
          {this.state.message && (
            <pre className="p-3 rounded-lg bg-[#0d1012] border border-[#3e4346] text-xs text-red-300 whitespace-pre-wrap break-words max-h-36 overflow-auto">
              {this.state.message}
            </pre>
          )}
          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={this.handleSoftRecover}
              className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-gradient-to-b from-[#e4e6e7] to-[#9da2a4] text-[#151719] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw size={16} />
              <span>กลับเข้าสู่สตูดิโอ</span>
            </button>
            <button
              type="button"
              onClick={this.handleResetHistoryAndReload}
              className="py-2.5 px-4 rounded-xl border border-[#62676a] bg-[#222628] hover:bg-[#323739] text-[#edf0f1] font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trash2 size={14} />
              <span>ล้างแคชประวัติและโหลดใหม่</span>
            </button>
          </div>
        </section>
      </main>
    );
  }
}

export default ErrorBoundary;
