import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex items-center justify-center h-full"
    >
      <div className="text-center">
        <div className="text-9xl mb-4">😵</div>
        <h1 className="text-4xl font-bold text-text-primary mb-2">404</h1>
        <p className="text-text-secondary mb-6">Page non trouvée</p>
        <Link to="/" className="btn btn-primary">
          Retour au Dashboard
        </Link>
      </div>
    </motion.div>
  );
}
