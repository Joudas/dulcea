export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-muted">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 text-sm text-muted-foreground sm:grid-cols-3">
        <div>
          <p className="font-heading text-lg font-semibold text-primary">
            Dulce Antojo
          </p>
          <p>Obleas, fresas con crema y micheladas.</p>
        </div>
        <div>
          <p className="font-medium text-foreground">Horario</p>
          <p>Martes a domingo · 2:00 p. m. – 10:00 p. m.</p>
        </div>
        <div>
          <p className="font-medium text-foreground">Contacto</p>
          {/* Placeholder link: the shop is fictional. */}
          <a
            href="https://wa.me/570000000000"
            className="underline underline-offset-4 hover:text-foreground"
            rel="noopener noreferrer"
            target="_blank"
          >
            WhatsApp
          </a>
        </div>
      </div>
      <p className="border-t border-border px-4 py-3 text-center text-xs text-muted-foreground">
        Proyecto de práctica para portafolio. Tienda ficticia.
      </p>
    </footer>
  );
}
