import './page-header.css';

type Props = {
  eyebrow?: string;
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Banner treatment with the website's hero lineup image behind the text */
  hero?: boolean;
};

export function PageHeader({ eyebrow, title, description, actions, hero }: Props) {
  return (
    <div className={`page-header${hero ? ' page-header--hero' : ''}`}>
      <div className="page-header__text">
        {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__desc">{description}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  );
}
