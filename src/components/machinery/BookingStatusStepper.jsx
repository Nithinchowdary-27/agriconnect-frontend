import React from 'react';
import { Clock, CheckCircle2, Truck, Wrench, Ban, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'pending', label: 'Pending', Icon: Clock },
  { key: 'accepted', label: 'Accepted', Icon: CheckCircle2 },
  { key: 'on_the_way', label: 'On the Way', Icon: Truck },
  { key: 'work_started', label: 'Work Started', Icon: Wrench },
  { key: 'completed', label: 'Completed', Icon: CheckCircle2 }
];

export default function BookingStatusStepper({ status, cancellationReason }) {
  if (status === 'rejected' || status === 'cancelled') {
    const isRejected = status === 'rejected';
    return (
      <div
        className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm ${
          isRejected
            ? 'bg-red-50 border-red-200 text-red-800'
            : 'bg-slate-100 border-slate-300 text-slate-700'
        }`}
      >
        {isRejected ? (
          <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
        ) : (
          <Ban className="w-5 h-5 shrink-0 mt-0.5 text-slate-500" />
        )}
        <div>
          <div className="font-bold">
            {isRejected ? 'Booking Rejected by Owner' : 'Booking Cancelled'}
          </div>
          {cancellationReason && (
            <div className="text-xs mt-0.5 opacity-90">Reason: {cancellationReason}</div>
          )}
        </div>
      </div>
    );
  }

  const activeIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === status)
  );

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="flex items-center justify-between min-w-[360px] gap-1">
        {STEPS.map((step, idx) => {
          const Icon = step.Icon;
          const isDone = idx < activeIdx || status === 'completed';
          const isCurrent = idx === activeIdx && status !== 'completed';
          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center text-center min-w-[60px]">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                    isDone
                      ? 'bg-[#1F6F43] border-[#1F6F43] text-white'
                      : isCurrent
                      ? 'bg-emerald-50 border-[#1F6F43] text-[#1F6F43] ring-4 ring-emerald-100'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`mt-1.5 text-[11px] font-semibold leading-tight ${
                    isDone || isCurrent ? 'text-[#1B3A2D]' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-1 rounded-full -mt-5 ${
                    idx < activeIdx ? 'bg-[#1F6F43]' : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
