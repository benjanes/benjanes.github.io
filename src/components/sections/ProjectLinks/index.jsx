const icons = {
  link: 'fa-solid fa-link',
  github: 'fa-brands fa-github',
  codepen: 'fa-brands fa-codepen',
  envelope: 'fa-solid fa-envelope',
};

export default function ProjectLinks({ content }) {
  const links = [];
  if (content.mainLink) links.push({ type: 'link', href: content.mainLink });
  if (content.ghLink) links.push({ type: 'github', href: content.ghLink });
  if (content.cpLink) links.push({ type: 'codepen', href: content.cpLink });
  if (content.email) links.push({ type: 'envelope', href: `mailto:${content.email}` });

  return (
    <div style={{ textAlign: 'center' }}>
      { links.map(link => (
        <a href={ link.href } key={ link.type } className='proj-link-btn' target='_blank' rel='noreferrer'>
          <i className={ icons[link.type] }></i>
        </a>
      )) }
    </div>
  );
}
