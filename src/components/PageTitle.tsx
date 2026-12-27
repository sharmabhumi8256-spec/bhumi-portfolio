import type { ReactNode } from 'react';
import { LiveText } from './LiveText';

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="page-head" data-under="dark">
      <div className="page-title wrap">
        <h1><LiveText text={title} /></h1>
        {children && <div className="page-title__intro">{children}</div>}
      </div>
    </div>
  );
}
