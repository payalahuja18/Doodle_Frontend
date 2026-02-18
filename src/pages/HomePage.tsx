import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.2 + i * 0.1, duration: 0.5 },
  }),
};

export function HomePage() {
  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 md:py-12 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.h1
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-stone-900 tracking-tight mb-4"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
        >
          AI-Powered Scientific Research
        </motion.h1>
        <motion.p
          className="text-base md:text-lg text-stone-600 mb-10 md:mb-12 max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          Explore papers, concepts, and domains with an autonomous research assistant. Ask questions
          and get synthesized answers in seconds.
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <Link to="/chat">
          <motion.span
            className="inline-flex items-center gap-3 px-8 py-4 md:px-10 md:py-5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-2xl shadow-lg shadow-blue-500/30 text-sm md:text-base"
            whileHover={{
              scale: 1.05,
              boxShadow: '0 20px 40px -12px rgba(59, 130, 246, 0.4)',
              rotateX: 2,
              rotateY: 2,
            }}
            whileTap={{ scale: 0.98 }}
            animate={{
              y: [0, -6, 0],
            }}
            transition={{
              y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
            }}
          >
            <svg
              className="w-5 h-5 md:w-6 md:h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            Start Research Chat
          </motion.span>
        </Link>
      </motion.div>

      <div
        className="mt-16 md:mt-20 grid sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 text-left"
        style={{ perspective: 1000, transformStyle: 'preserve-3d' }}
      >
        {[
          {
            icon: (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            ),
            title: 'Instant Answers',
            desc: 'Get coherent, synthesized responses to complex research questions in real time.',
          },
          {
            icon: (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            ),
            title: 'Scientific Focus',
            desc: 'Designed for researchers, students, and anyone exploring scientific topics.',
          },
          {
            icon: (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            ),
            title: 'Chat History',
            desc: 'Your conversations are saved locally so you can revisit past research anytime.',
          },
        ].map((card, i) => (
          <motion.div
            key={card.title}
            custom={i}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            whileHover={{
              y: -4,
              rotateX: 3,
              transition: { duration: 0.2 },
              boxShadow: '0 12px 24px -8px rgba(0,0,0,0.1)',
            }}
            className="p-5 md:p-6 bg-white/60 backdrop-blur-sm border border-blue-100 rounded-2xl shadow-sm hover:border-blue-200 transition-colors"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-blue-100 flex items-center justify-center mb-4">
              <svg className="w-5 h-5 md:w-6 md:h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {card.icon}
              </svg>
            </div>
            <h3 className="font-semibold text-stone-900 mb-2 text-sm md:text-base">{card.title}</h3>
            <p className="text-xs md:text-sm text-stone-600">{card.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
