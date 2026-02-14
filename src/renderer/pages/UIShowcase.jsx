import { motion } from 'framer-motion';
import { useState } from 'react';
import { 
  Button, 
  Card, 
  Input, 
  Textarea, 
  Select, 
  Badge, 
  StatusBadge,
  Modal, 
  Tooltip, 
  ProgressBar, 
  ProgressBarWithLabel,
  useNotification 
} from '@components/ui';

export default function UIShowcase() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [progress, setProgress] = useState(65);
  const { addNotification } = useNotification();

  const selectOptions = [
    { value: 'option1', label: 'Option 1' },
    { value: 'option2', label: 'Option 2' },
    { value: 'option3', label: 'Option 3' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8"
    >
      <h1 className="text-3xl font-bold text-text-primary mb-6">Composants UI</h1>

      {/* Buttons */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary mb-4">Boutons</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          <Button variant="primary" size="sm">Small</Button>
          <Button variant="primary" size="md">Medium</Button>
          <Button variant="primary" size="lg">Large</Button>
        </div>
      </Card>

      {/* Inputs */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary mb-4">Inputs</h2>
        <div className="space-y-4">
          <Input placeholder="Normal input" />
          <Input placeholder="Error input" error />
          <Input placeholder="Disabled input" disabled />
          <Textarea placeholder="Textarea..." />
          <Select options={selectOptions} placeholder="Sélectionner une option" />
        </div>
      </Card>

      {/* Badges */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary mb-4">Badges</h2>
        <div className="flex flex-wrap gap-3">
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="error">Error</Badge>
          <Badge variant="info">Info</Badge>
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          <StatusBadge status="active" />
          <StatusBadge status="busy" />
          <StatusBadge status="available" />
          <StatusBadge status="offline" />
        </div>
      </Card>

      {/* Progress */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary mb-4">Progress Bars</h2>
        <div className="space-y-4">
          <ProgressBar value={progress} max={100} />
          <ProgressBar value={progress} max={100} showLabel />
          <ProgressBarWithLabel 
            value={progress} 
            max={100} 
            label="Installation..."
            variant="primary"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setProgress(Math.max(0, progress - 10))}>-10%</Button>
            <Button size="sm" onClick={() => setProgress(Math.min(100, progress + 10))}>+10%</Button>
          </div>
        </div>
      </Card>

      {/* Tooltips */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary mb-4">Tooltips</h2>
        <div className="flex flex-wrap gap-4">
          <Tooltip content="Tooltip en haut" position="top">
            <Button variant="secondary">Hover (Top)</Button>
          </Tooltip>
          <Tooltip content="Tooltip en bas" position="bottom">
            <Button variant="secondary">Hover (Bottom)</Button>
          </Tooltip>
          <Tooltip content="Tooltip à gauche" position="left">
            <Button variant="secondary">Hover (Left)</Button>
          </Tooltip>
          <Tooltip content="Tooltip à droite" position="right">
            <Button variant="secondary">Hover (Right)</Button>
          </Tooltip>
        </div>
      </Card>

      {/* Modal */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary mb-4">Modal</h2>
        <Button onClick={() => setIsModalOpen(true)}>Ouvrir Modal</Button>
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Exemple de Modal"
          footer={
            <>
              <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
                Annuler
              </Button>
              <Button variant="primary" onClick={() => setIsModalOpen(false)}>
                Confirmer
              </Button>
            </>
          }
        >
          <p className="text-text-secondary">
            Ceci est le contenu de la modal. Vous pouvez y mettre n'importe quoi !
          </p>
        </Modal>
      </Card>

      {/* Notifications */}
      <Card>
        <h2 className="text-xl font-semibold text-text-primary mb-4">Notifications</h2>
        <div className="flex flex-wrap gap-3">
          <Button 
            variant="secondary"
            onClick={() => addNotification({
              title: 'Succès !',
              message: 'Opération réussie',
              type: 'success'
            })}
          >
            Success
          </Button>
          <Button 
            variant="secondary"
            onClick={() => addNotification({
              title: 'Erreur',
              message: 'Quelque chose s\'est mal passé',
              type: 'error'
            })}
          >
            Error
          </Button>
          <Button 
            variant="secondary"
            onClick={() => addNotification({
              title: 'Attention',
              message: 'Veuillez vérifier vos informations',
              type: 'warning'
            })}
          >
            Warning
          </Button>
          <Button 
            variant="secondary"
            onClick={() => addNotification({
              title: 'Information',
              message: 'Nouveau message reçu',
              type: 'info'
            })}
          >
            Info
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
