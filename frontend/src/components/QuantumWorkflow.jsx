import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image, Settings, Cpu, Brain, CheckCircle, AlertOctagon, HelpCircle, Activity } from 'lucide-react';

const steps = [
	{
		id: 1,
		label: 'Leaf Image Upload',
		desc: 'Ingesting high-res crop leaf raw matrix',
		icon: Image,
		color: 'text-emerald-400',
	},
	{
		id: 2,
		label: 'Image Preprocessing',
		desc: 'Rescaling to 224x224 and HSV normalization',
		icon: Settings,
		color: 'text-emerald-400',
	},
	{
		id: 3,
		label: 'Quantum Feature Optimization',
		desc: 'Quantum state mapping (Qubit Hilbert space)',
		icon: Cpu,
		color: 'text-cyan-400',
	},
	{
		id: 4,
		label: 'Neural Network Processing',
		desc: 'Running convolutional features extraction',
		icon: Brain,
		color: 'text-cyan-400',
	},
	{
		id: 5,
		label: 'Disease Classification',
		desc: 'Evaluating Softmax output node vectors',
		icon: Activity,
		color: 'text-emerald-400',
	},
	{
		id: 6,
		label: 'Severity Evaluation',
		desc: 'Mapping leaf affected area indices',
		icon: AlertOctagon,
		color: 'text-emerald-400',
	},
	{
		id: 7,
		label: 'Treatment Synthesizer',
		desc: 'Cross-referencing agronomic database prescriptions',
		icon: CheckCircle,
		color: 'text-emerald-400',
	},
];

const QuantumWorkflow = ({ activeStep, isAnalyzing }) => {
	return (
		<div className="w-full flex flex-col gap-6 p-6 glass-card rounded-2xl relative overflow-hidden">
			{/* Absolute glow background */}
			<div className="absolute -left-20 -bottom-20 w-44 h-44 rounded-full bg-emerald-500/5 blur-3xl animate-pulse-slow"></div>

			<div className="flex items-center justify-between border-b border-emerald-500/10 pb-4">
				<div>
					<span className="text-[9px] uppercase font-mono tracking-widest text-cyan-400">
						Pipeline telemetry
					</span>
					<h4 className="text-md font-bold text-slate-200 mt-0.5">
						LeafLens AI Analysis Timeline
					</h4>
				</div>
				{isAnalyzing && (
					<span className="text-xs font-mono text-cyan-400 animate-pulse flex items-center gap-1.5 bg-cyan-950/20 px-2.5 py-1 rounded-lg border border-cyan-500/15">
						<span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
						COMPUTING MATRIX STATE...
					</span>
				)}
			</div>

			{/* Timeline Steps Layout */}
			<div className="flex flex-col gap-5 relative pl-8">
				{/* Continuous Pipeline Connector Line */}
				<div className="absolute left-[15px] top-4 bottom-4 w-[1px] bg-gradient-to-b from-emerald-500/20 via-cyan-500/20 to-emerald-500/20"></div>

				{steps.map((step, idx) => {
					const StepIcon = step.icon;
					const isCompleted = activeStep > step.id;
					const isActive = activeStep === step.id;
					const isPending = activeStep < step.id;

					return (
						<div
							key={step.id}
							className="flex gap-4 items-start relative transition-all duration-300"
						>
							{/* Timeline Indicator Orb */}
							<div className="absolute left-[-25px] top-0.5 z-10 flex items-center justify-center">
								{isCompleted ? (
									<motion.div
										initial={{ scale: 0 }}
										animate={{ scale: 1 }}
										className="w-5.5 h-5.5 rounded-full bg-emerald-500 border border-emerald-400 flex items-center justify-center shadow-glow"
									>
										<svg
											className="w-3.5 h-3.5 text-black"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth="3"
												d="M5 13l4 4L19 7"
											/>
										</svg>
									</motion.div>
								) : isActive ? (
									<motion.div
										animate={{
											scale: [1, 1.15, 1],
											boxShadow: [
												'0 0 0 rgba(6,182,212,0)',
												'0 0 10px rgba(6,182,212,0.6)',
												'0 0 0 rgba(6,182,212,0)',
											],
										}}
										transition={{ repeat: Infinity, duration: 1.5 }}
										className="w-5.5 h-5.5 rounded-full bg-cyan-500 border border-cyan-300 flex items-center justify-center"
									>
										<span className="w-2 h-2 rounded-full bg-black"></span>
									</motion.div>
								) : (
									<div className="w-5.5 h-5.5 rounded-full bg-[var(--bg-card)] border border-emerald-500/20 flex items-center justify-center">
										<span className="text-[9px] font-mono font-bold text-slate-600">
											{step.id}
										</span>
									</div>
								)}
							</div>

							{/* Step content */}
							<div className="flex gap-3 items-center">
								<div
									className={`p-2 rounded-xl border transition-all duration-300 ${
										isActive
											? 'bg-cyan-500/10 border-cyan-400/40 text-cyan-400 shadow-cyanGlow'
											: isCompleted
											? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400'
											: 'bg-emerald-950/5 border-emerald-950/10 text-slate-600'
									}`}
								>
									<StepIcon className="w-4.5 h-4.5" />
								</div>
								<div className="flex flex-col">
									<span
										className={`text-xs font-semibold ${
											isActive
												? 'text-cyan-400'
												: isCompleted
												? 'text-emerald-400/80'
												: 'text-slate-500'
										}`}
									>
										{step.label}
									</span>
									<span className="text-[10px] text-slate-500 mt-0.5 leading-tight">
										{step.desc}
									</span>
								</div>
							</div>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default QuantumWorkflow;
