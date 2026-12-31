import Button from '../components/ui/Button';
import usePageMeta from '../hooks/usePageMeta';

const NotFound = () => {
  usePageMeta({ title: 'Page not found', description: 'This page does not exist or has been moved.', noIndex: true });

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-20 w-full">
      <section aria-labelledby="not-found-title" className="border border-brand-border bg-brand-surface p-6 md:p-12 space-y-4">
        <p className="font-mono text-title-tech text-brand-accent">404</p>
        <h1 id="not-found-title" className="font-display text-headline-lg-mobile md:text-headline-lg text-primary">
          Page not found
        </h1>
        <p className="text-body-lg text-on-surface-variant">
          This page doesn&apos;t exist or has been moved. Check the address, or continue from one of these pages.
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-4">
          <Button to="/" icon="home">
            Home
          </Button>
          <Button to="/portfolio" variant="outline">
            Portfolio
          </Button>
          <Button to="/blog" variant="outline">
            Blog
          </Button>
        </div>
      </section>
    </div>
  );
};

export default NotFound;
