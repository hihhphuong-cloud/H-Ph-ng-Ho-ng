import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, User, Bot, Sparkles, MessageSquare, Briefcase, Award, Phone, Mail, MapPin, ChevronRight, Loader2, X, Info, GraduationCap, Target, Layout, ExternalLink, Users, CheckCircle2, Download, FileText, Calendar, Zap, Camera, Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { chatWithAI } from './services/geminiService';
import { cn } from './lib/utils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

type ViewState = 'chat' | 'portfolio';

export default function App() {
  const [view, setView] = useState<ViewState>('chat');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Portfolio Images State
  const [heroImage, setHeroImage] = useState("https://storage.googleapis.com/applet-assets/h5bivuhfclwyejmt5sbdrh/input_file_6.png");
  const [aboutImage, setAboutImage] = useState("https://storage.googleapis.com/applet-assets/h5bivuhfclwyejmt5sbdrh/input_file_5.png");
  
  const [projects, setProjects] = useState([
    { 
      id: 'p1',
      title: "Tuyển sinh Đại học Xây dựng Hà Nội", 
      role: "Project Manager", 
      period: "2024 - 2026",
      stats: [
        { label: "TikTok Views", value: "279M+" },
        { label: "FB Reach", value: "145M+" },
        { label: "Content Pieces", value: "1000+" }
      ],
      desc: "Xây dựng Concept chủ đạo và lập kế hoạch nội dung dài hạn cho toàn bộ hệ thống kênh truyền thông của Nhà trường. Trực tiếp biên kịch và giám sát sản xuất kho nội dung số khổng lồ.",
      results: "Tăng tỷ lệ nhận diện thương hiệu trường lên +79% so với cùng kỳ, thu hút sự quan tâm lớn từ học sinh 2k7, 2k8.",
      img: "https://storage.googleapis.com/applet-assets/h5bivuhfclwyejmt5sbdrh/input_file_2.png",
      fallbackImg: "https://picsum.photos/seed/huce_edu/1200/800"
    },
    { 
      id: 'p2',
      title: "Build Up 2023 - 2024", 
      role: "Trưởng ban truyền thông", 
      period: "10/2022 - 11/2024",
      stats: [
        { label: "Attendees", value: "5000+" },
        { label: "Partners", value: "15+" },
        { label: "Videos", value: "10+" }
      ],
      desc: "Sáng tạo nội dung truyền cảm hứng, tổ chức các hoạt động đón tiếp và trải nghiệm văn hóa trường giúp Tân sinh viên nhanh chóng hòa nhập.",
      results: "Sự kiện trở thành dấu ấn văn hóa lớn nhất năm của sinh viên HUCE, thu hút sự đồng hành của nhiều nhà tài trợ lớn.",
      img: "https://storage.googleapis.com/applet-assets/h5bivuhfclwyejmt5sbdrh/input_file_1.png",
      fallbackImg: "https://picsum.photos/seed/event_buildup/1200/800"
    },
    { 
      id: 'p3',
      title: "HUCE Open Day 2025", 
      role: "Event Activation Manager", 
      period: "2025",
      stats: [
        { label: "Participants", value: "500+" },
        { label: "Workshops", value: "8" },
        { label: "Data Collected", value: "600+" }
      ],
      desc: "Tổ chức ngày hội trải nghiệm nghề nghiệp cho học sinh. Thiết kế hành trình trải nghiệm từ gian tư vấn, lớp học thử đến các hoạt động ngoại khóa.",
      results: "Chuyển đổi thành công 600+ data học sinh tiềm năng, tạo cầu nối trực tiếp giữa nhà trường và phụ huynh.",
      img: "https://storage.googleapis.com/applet-assets/h5bivuhfclwyejmt5sbdrh/input_file_3.png",
      fallbackImg: "https://picsum.photos/seed/openday_huce/1200/800"
    },
    { 
      id: 'p4',
      title: "Autodesk Technology Seminar", 
      role: "Project Coordinator (Freelance)", 
      period: "2024",
      stats: [
        { label: "Experts", value: "10+" },
        { label: "Companies", value: "50+" },
        { label: "Satisfaction", value: "95%" }
      ],
      desc: "Hỗ trợ điều phối hội thảo công nghệ chuyên sâu về giải pháp BIM và chuyển đổi số trong xây dựng. Quản lý danh sách khách mời VIP và nội dung truyền thông sau sự kiện.",
      results: "Góp phần xây dựng cộng đồng chuyên gia BIM tại Việt Nam, kết nối thành công các doanh nghiệp xây dựng với giải pháp công nghệ mới.",
      img: "https://storage.googleapis.com/applet-assets/h5bivuhfclwyejmt5sbdrh/input_file_0.png",
      fallbackImg: "https://picsum.photos/seed/autodesk_bim/1200/800"
    }
  ]);

  // Image Replacement State
  const [pendingImage, setPendingImage] = useState<{
    type: 'hero' | 'about' | 'project';
    projectId?: string;
    dataUrl: string;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'hero' | 'about' | 'project', projectId?: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPendingImage({
        type,
        projectId,
        dataUrl: reader.result as string
      });
    };
    reader.readAsDataURL(file);
    // Reset input
    e.target.value = '';
  };

  const confirmReplacement = () => {
    if (!pendingImage) return;

    if (pendingImage.type === 'hero') {
      setHeroImage(pendingImage.dataUrl);
    } else if (pendingImage.type === 'about') {
      setAboutImage(pendingImage.dataUrl);
    } else if (pendingImage.type === 'project' && pendingImage.projectId) {
      setProjects(prev => prev.map(p => p.id === pendingImage.projectId ? { ...p, img: pendingImage.dataUrl } : p));
    }

    setPendingImage(null);
  };

  const suggestions = [
    { text: "Dự án Build Up", icon: <Sparkles className="w-4 h-4" /> },
    { text: "Kinh nghiệm Agency", icon: <Briefcase className="w-4 h-4" /> },
    { text: "Kỹ năng Content", icon: <Award className="w-4 h-4" /> },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, view]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: text };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatWithAI(text, messages);
      const assistantMessage: Message = { role: 'assistant', content: response };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Rất tiếc, đã có lỗi xảy ra khi kết nối với trí tuệ nhân tạo. Bạn vui lòng thử lại sau nhé!" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-orange-100 selection:text-orange-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-200">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold text-lg leading-tight">Hà Phương Portfolio AI</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Communication Assistant</p>
            </div>
          </div>

          <nav className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button 
              onClick={() => setView('chat')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                view === 'chat' ? "bg-white text-orange-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Hỏi đáp AI</span>
            </button>
            <button 
              onClick={() => setView('portfolio')}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all",
                view === 'portfolio' ? "bg-white text-orange-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Layout className="w-4 h-4" />
              <span>Portfolio</span>
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-4 text-slate-400 border-l border-slate-200 pl-6">
            <a href="mailto:hi.hhphuong@gmail.com" className="hover:text-orange-500 transition-colors"><Mail className="w-5 h-5" /></a>
            <a href="tel:0971169788" className="hover:text-orange-500 transition-colors"><Phone className="w-5 h-5" /></a>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {view === 'chat' ? (
          <motion.main 
            key="chat"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="max-w-4xl mx-auto pt-24 pb-32 px-4 min-h-screen flex flex-col"
          >
            {/* Welcome Section */}
            <AnimatePresence>
              {messages.length === 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex-1 flex flex-col items-center justify-center text-center space-y-8 py-12"
                >
                  <div className="space-y-4">
                    <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900">
                      Hi, mình là trợ lý của <span className="text-orange-500">Hà Phương!</span> 👋
                    </h2>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
                      Tôi được huấn luyện để trả lời các câu hỏi về chuyên môn <strong>Truyền thông & Quản trị dự án</strong> của Phương. Bạn muốn tìm hiểu điều gì?
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl">
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(s.text)}
                        className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl hover:border-orange-500 hover:shadow-xl hover:shadow-orange-100 transition-all group text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-orange-50 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                            {s.icon}
                          </div>
                          <span className="font-semibold text-slate-700">{s.text}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-orange-500 transition-colors" />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat Messages */}
            <div 
              ref={scrollRef}
              className="flex-1 space-y-6 overflow-y-auto pb-8 scroll-smooth"
            >
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-4 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                    msg.role === 'user' ? "bg-slate-200 text-slate-600" : "bg-orange-500 text-white"
                  )}>
                    {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                    msg.role === 'user' 
                      ? "bg-slate-900 text-white rounded-tr-none" 
                      : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
                  )}>
                    <div className="prose prose-sm max-w-none prose-slate">
                      <ReactMarkdown>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex gap-4 mr-auto max-w-[85%] animate-pulse">
                  <div className="w-8 h-8 rounded-full bg-orange-200 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-orange-500 animate-spin" />
                  </div>
                  <div className="p-4 rounded-2xl bg-white border border-slate-100 text-slate-400 text-sm italic">
                    Đang truy xuất dữ liệu truyền thông...
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-slate-200 p-4">
              <div className="max-w-4xl mx-auto">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                  className="relative flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Hỏi mình về các chiến dịch truyền thông của Phương..."
                    className="w-full bg-slate-100 border-none rounded-2xl py-4 pl-6 pr-14 focus:ring-2 focus:ring-orange-500 transition-all text-slate-900 placeholder:text-slate-400"
                    disabled={isLoading}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="absolute right-2 p-2 rounded-xl bg-orange-500 text-white hover:bg-orange-600 disabled:bg-slate-200 disabled:text-slate-400 transition-all shadow-lg shadow-orange-200"
                  >
                    <Send className="w-6 h-6" />
                  </button>
                </form>
                <div className="mt-3 flex items-center justify-center gap-6 text-[10px] text-slate-400 font-medium uppercase tracking-widest">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Hà Nội</span>
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> hi.hhphuong@gmail.com</span>
                  <span>© 2026 Hà Phương Portfolio</span>
                </div>
              </div>
            </div>
          </motion.main>
        ) : (
          <motion.main 
            key="portfolio"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="pt-24 pb-20"
          >
            {/* Hero Section */}
            <section className="relative h-[70vh] flex items-center justify-center overflow-hidden bg-slate-900 text-white px-4">
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900" />
                  <img 
                    src={heroImage} 
                    onError={(e) => { e.currentTarget.src = "https://picsum.photos/seed/media/1920/1080?blur=10" }}
                    className="w-full h-full object-cover" 
                    alt="Background" 
                    referrerPolicy="no-referrer"
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute top-4 right-4 z-20 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 rounded-full text-white transition-all group"
                    title="Thay đổi ảnh nền"
                  >
                    <Camera className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'hero')}
                  />
                </div>
              <div className="relative z-10 text-center space-y-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-block px-4 py-1.5 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-400 text-xs font-bold uppercase tracking-widest"
                >
                  Content Executive & Project Manager
                </motion.div>
                <h2 className="text-6xl md:text-9xl font-black tracking-tighter leading-none">
                  PORTO<br />FOLIO
                </h2>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                  <button className="px-8 py-4 bg-orange-500 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-orange-600 transition-all shadow-xl shadow-orange-500/20">
                    <Download className="w-5 h-5" /> Tải xuống CV
                  </button>
                  <button 
                    onClick={() => setView('chat')}
                    className="px-8 py-4 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-white/20 transition-all"
                  >
                    <MessageSquare className="w-5 h-5" /> Chat với AI
                  </button>
                </div>
              </div>
            </section>

            {/* About Hà Phương Subsection */}
            <section id="about" className="max-w-6xl mx-auto px-4 py-32">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
                <div className="lg:col-span-5 space-y-8">
                  <div className="relative">
                    <div className="absolute -top-6 -left-6 w-32 h-32 bg-orange-500/20 rounded-full blur-3xl animate-pulse" />
                    <div className="relative aspect-[3/4] rounded-[2.5rem] overflow-hidden shadow-3xl border-[12px] border-white ring-1 ring-slate-200 group">
                      <img 
                        src={aboutImage} 
                        onError={(e) => { e.currentTarget.src = "https://picsum.photos/seed/portrait/800/1000" }}
                        className="w-full h-full object-cover" 
                        alt="Hà Phương" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <label className="cursor-pointer p-4 bg-white rounded-full text-slate-900 shadow-xl hover:scale-110 transition-transform">
                          <Camera className="w-6 h-6" />
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={(e) => handleFileChange(e, 'about')}
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="p-8 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-6">
                    <h4 className="font-black text-slate-900 flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-orange-500" /> HỌC VẤN & NỀN TẢNG
                    </h4>
                    <div className="space-y-6">
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">
                          <span className="font-bold text-slate-400 text-xs text-center">HUCE</span>
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">Đại học Xây dựng Hà Nội</p>
                          <p className="text-sm text-slate-500 italic leading-snug">Quản lý Xây dựng, Hạ tầng, Đất đai và Đô thị</p>
                          <p className="text-xs text-slate-400 mt-1">2022 - 2026</p>
                        </div>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Tư duy cốt lõi</p>
                        <p className="text-xs text-slate-600 leading-relaxed italic">
                          "Vận dụng quy trình quản lý dự án kỹ thuật (Project Management) vào việc tối ưu hóa hiệu suất truyền thông và quản trị thương hiệu."
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-12">
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-[10px] font-black uppercase tracking-widest">
                      <Info className="w-3 h-3" /> About Hà Phương
                    </div>
                    <h3 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight">
                      Kiến tạo giá trị<br />
                      <span className="text-orange-500">từ sự bài bản.</span>
                    </h3>
                    <p className="text-xl text-slate-600 leading-relaxed">
                      Phương không chỉ làm truyền thông bằng sự sáng tạo đơn thuần. Với nền tảng từ ngành <strong>Quản lý Xây dựng & Hạ tầng</strong>, Phương tiếp cận mọi chiến dịch bằng tư duy hệ thống: từ việc lập kế hoạch chi tiết, điều phối nhân sự đa nhiệm đến việc tối ưu hóa quy trình thực thi để đạt được kết quả đo lường được.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
                    <div className="space-y-6">
                      <h4 className="font-black text-slate-900 flex items-center gap-2 text-lg">
                        <Target className="w-5 h-5 text-orange-500" /> ĐỊNH HƯỚNG
                      </h4>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        Trở thành một <strong>Strategic Content Executive</strong> có khả năng kết nối giữa insight khách hàng và mục tiêu kinh doanh thông qua các chiến dịch truyền thông tích hợp (IMC).
                      </p>
                      <div className="space-y-3">
                        {[
                          "Content Management & Outsourcing",
                          "Digital Communication Strategy",
                          "Event Activation & Management"
                        ].map((item, i) => (
                          <div key={i} className="flex items-center gap-3 text-slate-800 font-bold text-xs uppercase tracking-wide">
                            <div className="w-1.5 h-1.5 rounded-full bg-orange-500" /> {item}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h4 className="font-black text-slate-900 flex items-center gap-2 text-lg">
                        <Users className="w-5 h-5 text-orange-500" /> KINH NGHIỆM LÕI
                      </h4>
                      <div className="space-y-4">
                        <div className="group">
                          <p className="font-bold text-slate-800 text-sm group-hover:text-orange-500 transition-colors">Project Manager</p>
                          <p className="text-xs text-slate-500">Tuyển sinh HUCE & Open Day (2024-2026)</p>
                        </div>
                        <div className="group">
                          <p className="font-bold text-slate-800 text-sm group-hover:text-orange-500 transition-colors">Content Lead</p>
                          <p className="text-xs text-slate-500">Advanced Learning Hub (2023-2024)</p>
                        </div>
                        <div className="group">
                          <p className="font-bold text-slate-800 text-sm group-hover:text-orange-500 transition-colors">Account Manager (Freelance)</p>
                          <p className="text-xs text-slate-500">Orin Agency & DaTech Projects</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-8">
                    <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-orange-500/20 transition-all duration-700" />
                      <div className="relative z-10 space-y-2 text-center md:text-left">
                        <p className="text-orange-500 font-black text-sm uppercase tracking-widest">Ready to collaborate?</p>
                        <h4 className="text-2xl font-bold">Hãy cùng tạo nên những chiến dịch đột phá!</h4>
                      </div>
                      <a href="mailto:hi.hhphuong@gmail.com" className="relative z-10 px-8 py-4 bg-white text-slate-900 rounded-2xl font-bold hover:bg-orange-500 hover:text-white transition-all shadow-xl shadow-white/5">
                        Liên hệ ngay
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Skills & Tools Section */}
            <section className="bg-white py-32 border-y border-slate-100">
              <div className="max-w-6xl mx-auto px-4">
                <div className="text-center space-y-4 mb-20">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest">
                    <Zap className="w-3 h-3" /> Expertise
                  </div>
                  <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">KỸ NĂNG & <span className="text-orange-500">CÔNG CỤ.</span></h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {[
                    {
                      title: "Management",
                      icon: <Briefcase className="w-6 h-6" />,
                      skills: ["Project Planning", "Team Coordination", "Budgeting", "Risk Management", "Stakeholder Relations"]
                    },
                    {
                      title: "Creative",
                      icon: <Sparkles className="w-6 h-6" />,
                      skills: ["Content Strategy", "Copywriting", "Storytelling", "Visual Direction", "Viral Concepting"]
                    },
                    {
                      title: "Technical",
                      icon: <Layout className="w-6 h-6" />,
                      skills: ["Data Analysis", "SEO/SEM Basics", "Social Media Analytics", "Canva/CapCut", "AI Prompting"]
                    }
                  ].map((cat, i) => (
                    <div key={i} className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/50 transition-all group">
                      <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-orange-500 shadow-sm mb-6 group-hover:bg-orange-500 group-hover:text-white transition-all">
                        {cat.icon}
                      </div>
                      <h4 className="text-xl font-black text-slate-900 mb-6 uppercase tracking-tight">{cat.title}</h4>
                      <ul className="space-y-4">
                        {cat.skills.map((skill, si) => (
                          <li key={si} className="flex items-center gap-3 text-slate-600 font-medium">
                            <div className="w-1.5 h-1.5 rounded-full bg-orange-300" /> {skill}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Timeline Section */}
            <section className="py-32 bg-slate-50 overflow-hidden">
              <div className="max-w-6xl mx-auto px-4">
                <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest">
                      <Calendar className="w-3 h-3" /> My Journey
                    </div>
                    <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">LỘ TRÌNH <span className="text-orange-500">PHÁT TRIỂN.</span></h3>
                  </div>
                </div>

                <div className="relative">
                  {/* Vertical Line */}
                  <div className="absolute left-0 md:left-1/2 top-0 bottom-0 w-px bg-slate-200 -translate-x-1/2 hidden md:block" />
                  
                  <div className="space-y-16">
                    {[
                      {
                        year: "2025 - 2026",
                        title: "Strategic Content Executive",
                        company: "HUCE & Freelance Projects",
                        desc: "Tập trung vào quản trị chiến lược nội dung đa kênh, tối ưu hóa tỷ lệ chuyển đổi và xây dựng hệ thống truyền thông bền vững.",
                        side: "left"
                      },
                      {
                        year: "2024",
                        title: "Project Manager",
                        company: "HUCE Admissions Campaign",
                        desc: "Dẫn dắt đội ngũ truyền thông tuyển sinh đạt kỷ lục về lượt tiếp cận và tương tác trên các nền tảng số.",
                        side: "right"
                      },
                      {
                        year: "2023",
                        title: "Content Lead",
                        company: "Advanced Learning Hub",
                        desc: "Xây dựng nền tảng nội dung giáo dục, quản lý đội ngũ cộng tác viên và điều phối các chiến dịch quảng bá khóa học.",
                        side: "left"
                      },
                      {
                        year: "2022",
                        title: "The Beginning",
                        company: "HUCE Student",
                        desc: "Bắt đầu hành trình tại HUCE, bén duyên với truyền thông thông qua các hoạt động CLB và sự kiện sinh viên.",
                        side: "right"
                      }
                    ].map((item, i) => (
                      <div key={i} className={cn(
                        "relative flex flex-col md:flex-row items-center gap-8 md:gap-0",
                        item.side === 'left' ? "md:flex-row-reverse" : ""
                      )}>
                        <div className="md:w-1/2 flex justify-center md:justify-start px-8">
                          <div className={cn(
                            "p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm max-w-md relative group hover:shadow-xl transition-all",
                            item.side === 'left' ? "md:text-right" : "md:text-left"
                          )}>
                            <div className={cn(
                              "absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-orange-500 rounded-full border-4 border-white shadow-sm z-10 hidden md:block",
                              item.side === 'left' ? "-right-10" : "-left-10"
                            )} />
                            <span className="text-orange-500 font-black text-xs uppercase tracking-widest mb-2 block">{item.year}</span>
                            <h4 className="text-xl font-black text-slate-900 mb-2">{item.title}</h4>
                            <p className="text-sm font-bold text-slate-400 mb-4">{item.company}</p>
                            <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                          </div>
                        </div>
                        <div className="md:w-1/2" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>


            {/* In-depth Project Showcase */}
            <section className="bg-slate-50 py-32">
              <div className="max-w-6xl mx-auto px-4">
                <div className="flex flex-col md:flex-row items-end justify-between mb-20 gap-8">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-600 text-[10px] font-black uppercase tracking-widest">
                      <Layout className="w-3 h-3" /> Project Showcase
                    </div>
                    <h3 className="text-5xl font-black text-slate-900 tracking-tight">CÁC DỰ ÁN <span className="text-orange-500">THỰC CHIẾN.</span></h3>
                  </div>
                  <p className="text-slate-500 max-w-md text-sm leading-relaxed">
                    Từ các chiến dịch Viral trên mạng xã hội đến việc tổ chức các sự kiện quy mô hàng nghìn người, mỗi dự án đều được thực hiện với sự chỉn chu và tư duy tối ưu kết quả.
                  </p>
                </div>

                <div className="space-y-24">
                  {projects.map((project, i) => (
                    <motion.div 
                      key={project.id}
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className={cn(
                        "grid grid-cols-1 lg:grid-cols-12 gap-12 items-center",
                        i % 2 !== 0 && "lg:flex-row-reverse"
                      )}
                    >
                      <div className={cn(
                        "lg:col-span-7 relative group",
                        i % 2 !== 0 ? "lg:order-2" : "lg:order-1"
                      )}>
                        <div className="absolute inset-0 bg-orange-500 rounded-[2.5rem] rotate-2 group-hover:rotate-1 transition-transform" />
                        <div className="relative aspect-video rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white">
                          <img 
                            src={project.img} 
                            onError={(e) => { e.currentTarget.src = project.fallbackImg }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                            alt={project.title} 
                            referrerPolicy="no-referrer" 
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <label className="cursor-pointer p-4 bg-white rounded-full text-slate-900 shadow-xl hover:scale-110 transition-transform">
                              <Camera className="w-6 h-6" />
                              <input 
                                type="file" 
                                className="hidden" 
                                accept="image/*"
                                onChange={(e) => handleFileChange(e, 'project', project.id)}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                      <div className={cn(
                        "lg:col-span-5 space-y-6",
                        i % 2 !== 0 ? "lg:order-1" : "lg:order-2"
                      )}>
                        <div className="flex items-center gap-3 text-orange-500 font-black text-xs uppercase tracking-widest">
                          <Calendar className="w-4 h-4" /> {project.period}
                        </div>
                        <h4 className="text-3xl font-black text-slate-900 leading-tight">{project.title}</h4>
                        <p className="text-slate-600 leading-relaxed">{project.desc}</p>
                        
                        <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-200">
                          {project.stats.map((stat, si) => (
                            <div key={si}>
                              <div className="text-xl font-black text-slate-900">{stat.value}</div>
                              <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{stat.label}</div>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 bg-orange-50 rounded-2xl border border-orange-100">
                          <p className="text-xs font-bold text-orange-700 uppercase tracking-wider mb-1">Kết quả đột phá</p>
                          <p className="text-sm text-slate-700 italic">"{project.results}"</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* Testimonials Section */}
            <section className="bg-white py-32">
              <div className="max-w-6xl mx-auto px-4">
                <div className="text-center space-y-4 mb-20">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-[10px] font-black uppercase tracking-widest">
                    <MessageSquare className="w-3 h-3" /> Testimonials
                  </div>
                  <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">NHẬN XÉT TỪ <span className="text-orange-500">ĐỐI TÁC.</span></h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {[
                    {
                      quote: "Phương có tư duy quản lý dự án cực kỳ tốt. Cách bạn ấy lập kế hoạch truyền thông rất logic và bài bản, giúp đội ngũ luôn nắm bắt được tiến độ và mục tiêu rõ ràng.",
                      author: "Trưởng phòng Truyền thông",
                      org: "Đại học Xây dựng Hà Nội"
                    },
                    {
                      quote: "Sự kết hợp giữa kiến thức kỹ thuật và khả năng sáng tạo nội dung của Phương là một điểm cộng lớn. Bạn ấy hiểu rõ sản phẩm và truyền tải nó một cách rất tự nhiên.",
                      author: "Creative Director",
                      org: "Orin Agency"
                    }
                  ].map((t, i) => (
                    <div key={i} className="p-10 bg-slate-50 rounded-[2.5rem] border border-slate-100 relative group hover:bg-white hover:shadow-2xl hover:shadow-orange-100 transition-all duration-500">
                      <div className="absolute top-8 right-10 text-orange-200 group-hover:text-orange-500 transition-colors">
                        <Sparkles className="w-12 h-12" />
                      </div>
                      <p className="text-lg text-slate-700 italic leading-relaxed mb-8 relative z-10">"{t.quote}"</p>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center text-white font-black">
                          {t.author[0]}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">{t.author}</p>
                          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">{t.org}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Partners Section */}
            <section className="bg-white py-24">
              <div className="max-w-6xl mx-auto px-4">
                <div className="text-center space-y-4 mb-16">
                  <h3 className="text-2xl font-bold text-slate-900">ĐỐI TÁC ĐÃ TỪNG LÀM VIỆC</h3>
                  <p className="text-slate-400 text-sm">Đồng hành cùng sự phát triển thương hiệu của các doanh nghiệp dẫn đầu</p>
                </div>
                <div className="flex flex-wrap justify-center gap-8 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
                  {['AUTODESK', 'COTECCONS', 'VINACONEX', 'FPT', 'TECH DATA', 'NEWTECONS', 'FREYSSINET', 'BSI VIETNAM'].map((partner, i) => (
                    <div key={i} className="px-6 py-3 bg-slate-50 rounded-xl border border-slate-100 font-black text-slate-400 tracking-tighter text-xl">
                      {partner}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-900 text-white py-24">
              <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12">
                <div className="md:col-span-2 space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white shadow-lg shadow-orange-500/20">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <h4 className="font-black text-2xl tracking-tight">Hà Phương Portfolio</h4>
                  </div>
                  <p className="text-slate-400 text-lg leading-relaxed max-w-md">
                    Kiến tạo giá trị thông qua tư duy quản trị dự án kỹ thuật và sự sáng tạo không giới hạn trong truyền thông.
                  </p>
                  <button className="px-6 py-3 bg-white/10 hover:bg-orange-500 text-white rounded-xl font-bold transition-all flex items-center gap-2">
                    <FileText className="w-5 h-5" /> Tải xuống hồ sơ năng lực
                  </button>
                </div>
                <div className="space-y-6">
                  <h4 className="font-bold text-lg">Liên hệ</h4>
                  <ul className="space-y-4">
                    <li className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors">
                      <Mail className="w-5 h-5 text-orange-500" /> hi.hhphuong@gmail.com
                    </li>
                    <li className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors">
                      <Phone className="w-5 h-5 text-orange-500" /> 0971169788
                    </li>
                    <li className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors">
                      <MapPin className="w-5 h-5 text-orange-500" /> Hà Nội, Việt Nam
                    </li>
                  </ul>
                </div>
                <div className="space-y-6">
                  <h4 className="font-bold text-lg">Mạng xã hội</h4>
                  <div className="flex gap-4">
                    {['FB', 'LI', 'TT', 'ZL'].map((social, i) => (
                      <button key={i} className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-orange-500 hover:border-orange-500 transition-all group">
                        <span className="font-black text-slate-500 group-hover:text-white transition-colors">{social}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="max-w-6xl mx-auto px-4 mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-[10px] tracking-widest uppercase font-bold">
                <span>© 2026 Hoàng Thị Hà Phương</span>
                <div className="flex gap-8">
                  <button className="hover:text-white transition-colors">Privacy Policy</button>
                  <button className="hover:text-white transition-colors">Terms of Service</button>
                </div>
              </div>
            </footer>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {pendingImage && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPendingImage(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 space-y-6">
                <div className="flex items-center gap-4 text-orange-600">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-slate-900">Xác nhận thay đổi ảnh?</h3>
                    <p className="text-sm text-slate-500">Bạn có chắc chắn muốn thay thế hình ảnh này không?</p>
                  </div>
                </div>

                <div className="aspect-video rounded-2xl overflow-hidden border border-slate-100 shadow-inner bg-slate-50">
                  <img 
                    src={pendingImage.dataUrl} 
                    className="w-full h-full object-cover" 
                    alt="Preview" 
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    onClick={() => setPendingImage(null)}
                    className="flex-1 px-6 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button 
                    onClick={confirmReplacement}
                    className="flex-1 px-6 py-4 bg-orange-500 text-white rounded-2xl font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200 flex items-center justify-center gap-2"
                  >
                    <Check className="w-5 h-5" /> Xác nhận
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
