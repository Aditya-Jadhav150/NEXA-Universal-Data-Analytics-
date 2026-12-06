import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp, TOUR_STEPS } from '../../context/AppContext';
import {
  Compass, ChevronRight, ChevronLeft, X, Check,
  Sparkles, Layers, ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TargetRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function SpotlightTour() {
  const {
    showTour, tourStep, nextTourStep, prevTourStep,
    skipTour, finishTour, setTourStep,
    tourMode, setTourMode, activeTourSteps
  } = useApp();
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number } | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const currentStep = activeTourSteps[tourStep] || activeTourSteps[0];
  const totalSteps = activeTourSteps.length;
  const isLastStep = tourStep === totalSteps - 1;

  // Locate the target element and measure its bounding box
  const measureTarget = useCallback(() => {
    if (!showTour || !currentStep) return;

    if (currentStep.placement === 'center' || currentStep.target === 'tour-completion') {
      setTargetRect(null);
      return;
    }

    const selector = `[data-tour="${currentStep.target}"]`;
    const el = document.querySelector(selector);

    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      const rect = el.getBoundingClientRect();
      setTargetRect({
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
      });
    } else {
      // Element not in DOM right now
      setTargetRect(null);
    }
  }, [showTour, currentStep]);

  // Re-measure on step change, resize, scroll
  useEffect(() => {
    if (!showTour) return;

    // Small delay to allow any navigation/scroll to settle
    const timer = setTimeout(() => {
      measureTarget();
    }, 150);

    const handleResize = () => measureTarget();
    const handleScroll = () => measureTarget();

    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [showTour, tourStep, measureTarget]);

  // Compute Popover Position
  useEffect(() => {
    if (!showTour) return;

    const popoverEl = popoverRef.current;
    const popoverWidth = popoverEl?.offsetWidth || 380;
    const popoverHeight = popoverEl?.offsetHeight || 220;

    const margin = 16;
    const padding = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    if (!targetRect || currentStep.placement === 'center') {
      // Center in screen
      setPopoverPos({
        top: Math.max(margin, (vh - popoverHeight) / 2),
        left: Math.max(margin, (vw - popoverWidth) / 2),
      });
      return;
    }

    let top = 0;
    let left = 0;
    const placement = currentStep.placement || 'bottom';

    if (placement === 'bottom') {
      top = targetRect.y + targetRect.height + padding + 10;
      left = targetRect.x + (targetRect.width - popoverWidth) / 2;
    } else if (placement === 'top') {
      top = targetRect.y - popoverHeight - padding - 10;
      left = targetRect.x + (targetRect.width - popoverWidth) / 2;
    } else if (placement === 'right') {
      top = targetRect.y + (targetRect.height - popoverHeight) / 2;
      left = targetRect.x + targetRect.width + padding + 10;
    } else if (placement === 'left') {
      top = targetRect.y + (targetRect.height - popoverHeight) / 2;
      left = targetRect.x - popoverWidth - padding - 10;
    }

    // Clamp inside viewport
    left = Math.max(margin, Math.min(vw - popoverWidth - margin, left));
    top = Math.max(margin, Math.min(vh - popoverHeight - margin, top));

    setPopoverPos({ top, left });
  }, [showTour, targetRect, currentStep]);

  // Keyboard navigation
  useEffect(() => {
    if (!showTour) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipTour();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        nextTourStep();
      } else if (e.key === 'ArrowLeft') {
        prevTourStep();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showTour, nextTourStep, prevTourStep, skipTour]);

  if (!showTour || !currentStep) return null;

  const pad = 6;

  return (
    <div className="fixed inset-0 z-50 pointer-events-auto">
      {/* SVG Mask Spotlight Cutout */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none transition-all duration-300"
        style={{ zIndex: 50 }}
      >
        <defs>
          <mask id="nexa-spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.x - pad}
                y={targetRect.y - pad}
                width={targetRect.width + pad * 2}
                height={targetRect.height + pad * 2}
                rx="8"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.72)"
          mask="url(#nexa-spotlight-mask)"
        />
      </svg>

      {/* Accent Ring around target element */}
      {targetRect && (
        <div
          className="fixed rounded-lg pointer-events-none transition-all duration-300 border-2 border-[var(--accent)]"
          style={{
            zIndex: 51,
            left: targetRect.x - pad,
            top: targetRect.y - pad,
            width: targetRect.width + pad * 2,
            height: targetRect.height + pad * 2,
            boxShadow: '0 0 0 4px rgba(99, 102, 241, 0.25), 0 8px 24px rgba(0, 0, 0, 0.5)',
          }}
        />
      )}

      {/* Floating Popover Tooltip */}
      <div
        ref={popoverRef}
        className="fixed z-52 w-[92vw] sm:w-[400px] rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] shadow-2xl transition-all duration-200 overflow-hidden"
        style={{
          top: popoverPos?.top ?? 100,
          left: popoverPos?.left ?? 100,
          boxShadow: '0 20px 40px -8px rgba(0, 0, 0, 0.6), 0 0 0 1px var(--border-default)',
        }}
      >
        {/* Popover Header */}
        <div className="px-5 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-surface)]">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Compass size={14} className="text-[var(--accent)]" />
            <span className="font-mono text-xs text-[var(--text-muted)]">
              Step {tourStep + 1} of {totalSteps}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] rounded-md p-0.5 text-xs">
              <button
                onClick={() => { setTourMode('quick'); setTourStep(0); }}
                className={`px-2 py-0.5 rounded transition ${tourMode === 'quick' ? 'bg-[var(--accent)] text-[var(--accent-foreground)] font-semibold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
              >
                Quick (1m)
              </button>
              <button
                onClick={() => { setTourMode('full'); setTourStep(0); }}
                className={`px-2 py-0.5 rounded transition ${tourMode === 'full' ? 'bg-[var(--accent)] text-[var(--accent-foreground)] font-semibold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}
              >
                Full (3m)
              </button>
            </div>

            <button
              onClick={skipTour}
              className="p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] transition"
              title="Skip tour (Esc)"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Popover Content */}
        <div className="p-5 space-y-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)] tracking-tight">
            {currentStep.title}
          </h3>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {currentStep.description}
          </p>

          {/* Special Completion Actions on Last Step */}
          {isLastStep && (
            <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => {
                  finishTour();
                  navigate('/workspaces');
                }}
                className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] font-medium text-left transition"
              >
                <div className="font-semibold text-[var(--text-primary)]">Change Workspace</div>
                <div className="text-xs text-[var(--text-muted)]">Switch to another industry</div>
              </button>
              <button
                onClick={() => {
                  finishTour();
                  navigate('/data-sources');
                }}
                className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] font-medium text-left transition"
              >
                <div className="font-semibold text-[var(--text-primary)]">Import Data</div>
                <div className="text-xs text-[var(--text-muted)]">Upload CSV, Excel, SQL</div>
              </button>
            </div>
          )}
        </div>

        {/* Step Progress Dots */}
        <div className="px-5 py-2 flex items-center gap-1 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/50">
          {activeTourSteps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setTourStep(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === tourStep
                  ? 'w-6 bg-[var(--accent)]'
                  : idx < tourStep
                  ? 'w-2 bg-[var(--text-secondary)]'
                  : 'w-2 bg-[var(--border-default)]'
              }`}
              title={`Go to step ${idx + 1}`}
            />
          ))}
        </div>

        {/* Popover Footer Buttons */}
        <div className="px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between text-xs">
          <button
            onClick={skipTour}
            className="text-[var(--text-muted)] hover:text-[var(--text-secondary)] font-medium transition"
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={prevTourStep}
              disabled={tourStep === 0}
              className={`px-3 py-1.5 rounded-lg font-medium border border-[var(--border-subtle)] flex items-center gap-1 transition ${
                tourStep === 0
                  ? 'opacity-40 cursor-not-allowed text-[var(--text-muted)]'
                  : 'hover:bg-[var(--bg-surface-subtle)] text-[var(--text-primary)]'
              }`}
            >
              <ChevronLeft size={13} />
              Back
            </button>

            <button
              onClick={isLastStep ? finishTour : nextTourStep}
              className="px-4 py-1.5 rounded-lg font-semibold text-[var(--accent-foreground)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] transition flex items-center gap-1 shadow-xs"
            >
              {isLastStep ? (
                <>
                  <Check size={13} />
                  Start Exploring
                </>
              ) : (
                <>
                  Next
                  <ChevronRight size={13} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
