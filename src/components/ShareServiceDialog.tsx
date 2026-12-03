import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Download, Copy, Check, Share2, MessageCircle, Facebook, Instagram } from "lucide-react";
import placeholder from "@/assets/service-placeholder.jpg";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  service: {
    id: string;
    title: string;
    price: number;
    location: string | null;
    image_url: string | null;
    category?: string;
  };
  sellerName?: string;
  sellerAvatarUrl?: string | null;
  isOwner?: boolean;
}

const SITE = "https://husler.lovable.app";

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] => {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
      if (lines.length === maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  if (lines.length === maxLines && words.length > lines.join(" ").split(/\s+/).length) {
    lines[lines.length - 1] = lines[lines.length - 1].replace(/\s\S*$/, "") + "…";
  }
  return lines;
};

export const ShareServiceDialog = ({ open, onOpenChange, service, sellerName, sellerAvatarUrl, isOwner = false }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const link = `${SITE}/service/${service.id}`;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const W = 1080;
      const H = 1350; // 4:5 — perfect for IG / WA Status / FB
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background gradient (navy → forest)
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#0a1726");
      grad.addColorStop(1, "#16453a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Decorative mint glow
      const glow = ctx.createRadialGradient(W * 0.85, H * 0.15, 0, W * 0.85, H * 0.15, 600);
      glow.addColorStop(0, "rgba(58, 217, 168, 0.45)");
      glow.addColorStop(1, "rgba(58, 217, 168, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Top bar — brand
      ctx.fillStyle = "#3ad9a8";
      ctx.font = "bold 36px 'Space Grotesk', sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText("ZIMHUSTLE", 60, 60);
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = "20px 'DM Sans', sans-serif";
      ctx.fillText("Zimbabwe's hustler marketplace", 60, 105);

      // Service image card
      const imgX = 60, imgY = 170, imgW = W - 120, imgH = 600;
      const radius = 32;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(imgX + radius, imgY);
      ctx.arcTo(imgX + imgW, imgY, imgX + imgW, imgY + imgH, radius);
      ctx.arcTo(imgX + imgW, imgY + imgH, imgX, imgY + imgH, radius);
      ctx.arcTo(imgX, imgY + imgH, imgX, imgY, radius);
      ctx.arcTo(imgX, imgY, imgX + imgW, imgY, radius);
      ctx.closePath();
      ctx.clip();
      try {
        const img = await loadImage(service.image_url || placeholder);
        // cover
        const ratio = Math.max(imgW / img.width, imgH / img.height);
        const dw = img.width * ratio;
        const dh = img.height * ratio;
        ctx.drawImage(img, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
      } catch {
        ctx.fillStyle = "#1a2e3f";
        ctx.fillRect(imgX, imgY, imgW, imgH);
      }
      ctx.restore();

      // Title
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 64px 'Space Grotesk', sans-serif";
      const titleLines = wrapText(ctx, service.title, W - 120, 2);
      titleLines.forEach((l, i) => ctx.fillText(l, 60, 820 + i * 76));

      // Seller / location row
      const metaY = 820 + titleLines.length * 76 + 20;
      // Seller avatar (circle) + name + location
      const avatarSize = 64;
      let textX = 60;
      if (sellerAvatarUrl) {
        try {
          const av = await loadImage(sellerAvatarUrl);
          ctx.save();
          ctx.beginPath();
          ctx.arc(60 + avatarSize / 2, metaY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          const ar = Math.max(avatarSize / av.width, avatarSize / av.height);
          const aw = av.width * ar;
          const ah = av.height * ar;
          ctx.drawImage(av, 60 + (avatarSize - aw) / 2, metaY + (avatarSize - ah) / 2, aw, ah);
          ctx.restore();
          // ring
          ctx.strokeStyle = "rgba(58, 217, 168, 0.9)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(60 + avatarSize / 2, metaY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
          ctx.stroke();
          textX = 60 + avatarSize + 18;
        } catch { /* ignore avatar failures */ }
      }
      ctx.font = "bold 28px 'DM Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "top";
      if (sellerName) ctx.fillText(sellerName, textX, metaY + 4);
      if (service.location) {
        ctx.font = "24px 'DM Sans', sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.fillText(service.location, textX, metaY + 36);
      }

      // Price pill
      const priceText = `From $${Number(service.price).toFixed(0)}`;
      ctx.font = "bold 56px 'Space Grotesk', sans-serif";
      const pricePadX = 36;
      const priceW = ctx.measureText(priceText).width + pricePadX * 2;
      const priceH = 96;
      const priceX = 60;
      const priceY = H - 220;
      ctx.fillStyle = "#3ad9a8";
      ctx.beginPath();
      const r = 48;
      ctx.moveTo(priceX + r, priceY);
      ctx.arcTo(priceX + priceW, priceY, priceX + priceW, priceY + priceH, r);
      ctx.arcTo(priceX + priceW, priceY + priceH, priceX, priceY + priceH, r);
      ctx.arcTo(priceX, priceY + priceH, priceX, priceY, r);
      ctx.arcTo(priceX, priceY, priceX + priceW, priceY, r);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#0a1726";
      ctx.textBaseline = "middle";
      ctx.fillText(priceText, priceX + pricePadX, priceY + priceH / 2);

      // Bottom CTA
      ctx.textBaseline = "top";
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "22px 'DM Sans', sans-serif";
      ctx.fillText("View & book on", 60, H - 90);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 32px 'Space Grotesk', sans-serif";
      ctx.fillText("husler.lovable.app", 60, H - 60);

      if (cancelled) return;
      setPosterUrl(canvas.toDataURL("image/png"));
    })();
    return () => { cancelled = true; };
  }, [open, service, sellerName, sellerAvatarUrl]);

  const download = () => {
    if (!posterUrl) return;
    const a = document.createElement("a");
    a.href = posterUrl;
    a.download = `zimhustle-${service.id}.png`;
    a.click();
    toast.success("Poster downloaded");
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy");
    }
  };

  const priceText = `$${Number(service.price).toFixed(0)}`;
  const locationText = service.location ? ` in ${service.location}` : "";
  const shareText = `Check out ${service.title} on ZimHustle for ${priceText}${locationText}. View the listing here: ${link}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;

  const nativeShare = async () => {
    if (!navigator.share) { copyLink(); return; }
    try {
      await navigator.share({ title: service.title, text: shareText, url: link });
    } catch { /* user cancelled */ }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Share this service</DialogTitle>
          <DialogDescription>{isOwner ? "Download your promo poster or share the direct listing anywhere." : "Share the direct listing anywhere."}</DialogDescription>
        </DialogHeader>

        <div className="overflow-hidden rounded-lg border border-border bg-muted/30">
          {posterUrl ? (
            <img src={posterUrl} alt="Promotional poster" className="w-full" />
          ) : (
            <div className="aspect-[4/5] w-full animate-pulse bg-muted" />
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />

        <div className="flex items-center gap-2">
          <Input readOnly value={link} className="text-xs" onFocus={(e) => e.currentTarget.select()} />
          <Button size="sm" variant="outline" onClick={copyLink}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button onClick={download} disabled={!posterUrl || !isOwner} className="bg-gradient-mint text-navy">
            <Download className="mr-2 h-4 w-4" /> Download poster
          </Button>
          <Button onClick={nativeShare} variant="outline">
            <Share2 className="mr-2 h-4 w-4" /> Share…
          </Button>
          <a href={waUrl} target="_blank" rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition hover:bg-accent">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
          <a href={fbUrl} target="_blank" rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition hover:bg-accent">
            <Facebook className="h-4 w-4" /> Facebook
          </a>
          <a href={twitterUrl} target="_blank" rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-secondary px-4 py-2 text-sm font-medium text-secondary-foreground transition hover:bg-accent">
            <Share2 className="h-4 w-4" /> Twitter
          </a>
        </div>
        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <Instagram className="h-3 w-3" /> For Instagram & WhatsApp Status: download the poster, then upload from your gallery.
        </p>
      </DialogContent>
    </Dialog>
  );
};