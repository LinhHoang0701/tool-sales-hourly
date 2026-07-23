'use client';
import { Fragment } from 'react';

const CHECK_SVG = (
  <svg width="13" height="13" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

export default function StepIndicator({ currentStep }) {
  const steps = [
    { label: 'Đăng nhập', desc: 'Nhập tài khoản API' },
    { label: 'Thông tin báo cáo', desc: 'Ngày, mã máy, số lô' },
    { label: 'Tải dữ liệu & Gửi', desc: 'Upload Excel, nhấn Gửi' },
  ];

  return (
    <div className="steps">
      {steps.map((step, i) => {
        const num = i + 1;
        const done = currentStep > num;
        const active = currentStep === num;
        return (
          <Fragment key={num}>
            {i > 0 && <div className="step-connector" />}
            <div className={`step ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
              <div className="step-num">
                {done ? CHECK_SVG : num}
              </div>
              <div>
                <div className="step-label">{step.label}</div>
                <div className="step-desc">{step.desc}</div>
              </div>
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
