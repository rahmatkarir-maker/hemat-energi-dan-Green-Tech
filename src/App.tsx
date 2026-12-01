import { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { EducationAndRenewables } from './components/EducationAndRenewables';
import { EcoProductShowcase } from './components/EcoProductShowcase';
import {
  CalculatorState,
  CalculatorSummary,
  EnergyCalculator,
} from './components/EnergyCalculator';
import { SolarConsultation } from './components/SolarConsultation';
import { ConsultationChatbot } from './components/ConsultationChatbot';
import { Footer } from './components/Footer';
import type { EcoProduct } from './data/campaignData';

const INITIAL_CALCULATOR_STATE: CalculatorState = {
  tariffId: '2200',
  monthlyBill: 1350000,
  ledCount: 10,
  useSmartControl: true,
  acUnits: 2,
  solarPackageId: '3.3kwp',
  regionId: 'jawa-bali',
};

export default function App() {
  const [calculatorState, setCalculatorState] = useState<CalculatorState>(
    INITIAL_CALCULATOR_STATE,
  );
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);
  const [transferredSummary, setTransferredSummary] =
    useState<CalculatorSummary | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  const handleApplyProductToCalculator = (product: EcoProduct) => {
    setCalculatorState((prev) => ({
      ...prev,
      ledCount: product.calculatorPreset.ledCount ?? prev.ledCount,
      useSmartControl:
        product.calculatorPreset.useSmartControl ?? prev.useSmartControl,
    }));
    setAppliedNotice(
      `Preset "${product.name}" telah diterapkan ke simulasi kalkulator di bawah ini.`,
    );

    const calcEl = document.getElementById('kalkulator');
    if (calcEl) {
      calcEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetCalculator = () => {
    setCalculatorState(INITIAL_CALCULATOR_STATE);
    setAppliedNotice(null);
  };

  const handleTransferToConsultation = (summary: CalculatorSummary) => {
    setTransferredSummary(summary);
    const consultEl = document.getElementById('konsultasi');
    if (consultEl) {
      consultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-[#0F1916]">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <EducationAndRenewables />
        <EcoProductShowcase onApplyToCalculator={handleApplyProductToCalculator} />
        <EnergyCalculator
          state={calculatorState}
          onChange={(next) => {
            setCalculatorState(next);
            if (appliedNotice) setAppliedNotice(null);
          }}
          onReset={handleResetCalculator}
          onTransferToConsultation={handleTransferToConsultation}
          appliedNotice={appliedNotice}
        />
        <SolarConsultation
          transferredSummary={transferredSummary}
          onOpenChat={() => setChatOpen(true)}
        />
      </main>
      <Footer />
      <ConsultationChatbot
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        calculatorState={calculatorState}
      />
    </div>
  );
}
