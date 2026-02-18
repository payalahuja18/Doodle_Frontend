import { Outlet, Link } from 'react-router-dom';
import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { GridBackground } from '../components/GridBackground';
import { HoverShapes } from '../components/HoverShapes';
import { LoginModal } from '../components/LoginModal';
import { ContactModal } from '../components/ContactModal';
import { KnowMoreModal } from '../components/KnowMoreModal';
import { ChatHistoryModal } from '../components/ChatHistoryModal';

const navButton =
  'text-sm text-stone-700 hover:text-blue-600 transition-all duration-200 px-3 py-2 md:px-4 rounded-lg border border-transparent hover:border-blue-200 hover:bg-blue-50/80 font-medium';

const navButtonPrimary =
  'text-sm text-white bg-blue-600 hover:bg-blue-700 transition-all duration-200 px-3 py-2 md:px-4 rounded-lg border border-blue-600 hover:border-blue-700 font-medium shadow-sm';

export function MainLayout() {
  const { user, logout, isAuthenticated } = useAuth();
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [knowMoreModalOpen, setKnowMoreModalOpen] = useState(false);
  const [chatHistoryModalOpen, setChatHistoryModalOpen] = useState(false);

  const closeLogin = useCallback(() => setLoginModalOpen(false), []);
  const closeContact = useCallback(() => setContactModalOpen(false), []);
  const closeKnowMore = useCallback(() => setKnowMoreModalOpen(false), []);
  const closeChatHistory = useCallback(() => setChatHistoryModalOpen(false), []);

  return (
    <div className="min-h-screen flex flex-col relative">
      <GridBackground />
      <HoverShapes />
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 flex items-center justify-between px-4 py-3 md:px-6 md:py-4 mx-3 md:mx-4 mt-3 rounded-2xl bg-white/70 backdrop-blur-md border border-blue-100 shadow-sm"
      >
        <Link to="/" className="group block">
          <h1 className="nav-logo font-semibold text-stone-900 tracking-tight leading-tight group-hover:text-blue-600 transition-colors">
            Doodle
          </h1>
          <p className="text-[10px] md:text-xs text-stone-500 mt-0.5 group-hover:text-stone-600 transition-colors">
            Autonomous Scientific Research Engine
          </p>
        </Link>
        <nav className="flex items-center gap-1 md:gap-2 flex-wrap justify-end">
          <Link to="/chat" className={navButton}>
            Chat
          </Link>
          <button type="button" onClick={() => setKnowMoreModalOpen(true)} className={navButton}>
            Know More
          </button>
          <button type="button" onClick={() => setChatHistoryModalOpen(true)} className={navButton}>
            Chat History
          </button>
          <button type="button" onClick={() => setContactModalOpen(true)} className={navButton}>
            Contact Us
          </button>
          {isAuthenticated && user ? (
            <>
              <span className="text-stone-300 mx-1 hidden sm:inline">|</span>
              <span className="text-sm text-stone-600 px-2">{user.username}</span>
              <button type="button" onClick={logout} className={navButton}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <span className="text-stone-300 mx-1 hidden sm:inline">|</span>
              <span className="text-xs text-stone-500 px-2 hidden sm:inline">Guest Mode</span>
              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className={navButtonPrimary}
              >
                Sign In
              </button>
            </>
          )}
        </nav>
      </motion.header>
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 pb-8 md:px-6">
        <Outlet />
      </main>
      <LoginModal isOpen={loginModalOpen} onClose={closeLogin} />
      <ContactModal isOpen={contactModalOpen} onClose={closeContact} />
      <KnowMoreModal isOpen={knowMoreModalOpen} onClose={closeKnowMore} />
      <ChatHistoryModal isOpen={chatHistoryModalOpen} onClose={closeChatHistory} />
    </div>
  );
}
