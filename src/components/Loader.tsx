import { Loader2 } from "lucide-react";
import { motion } from "motion/react";

interface LoaderProps {
  message?: string;
}

export default function Loader({ message = "Memuat data klinis..." }: LoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 min-h-[400px]">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
        className="text-brand-blue"
      >
        <Loader2 size={48} className="stroke-[1.5]" />
      </motion.div>
      <motion.p
        initial={{ opacity: 0.5 }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="mt-4 text-sm font-mono text-slate-400 tracking-wider text-center"
      >
        {message}
      </motion.p>
    </div>
  );
}
