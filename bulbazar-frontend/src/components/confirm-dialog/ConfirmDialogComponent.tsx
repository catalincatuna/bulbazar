import { Button } from "@/components/ui/button";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import ConfirmDialogService, {
  ConfirmDialogPayload,
} from "./ConfirmDialogService.ts";
import { cn } from "@/lib/utils";

const variantsStyles = {
  default: {title: '', button: ''},
  warn: {title: '', button: ''},
  danger: {title: '', button: ''},
}

export default function ConfirmDialogComponent() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState<ConfirmDialogPayload>();

  const handleClose = () => {
    if (!loading) {
      setOpen(false);
    }
  };

  const submit = () => {
    console.log('SUBMIT');
    const result = payload?.confirmCallback();
    console.log(payload?.confirmCallback);

    if (result instanceof Promise) {
      console.log('result is promise');
      setLoading(true);
      result
        .then(() => {
          setOpen(false);
        })
        .catch((error) => {
          console.error("Confirm dialog error:", error);
          setOpen(false);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setOpen(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    const subscription = ConfirmDialogService.onDialogRequest().subscribe(
      (payload) => {
        setPayload(payload);
        setOpen(true);
      }
    );
    return () => subscription.unsubscribe();
  }, []);


  // const getIcon = () => {
  //   switch (variant) {
  //     case 'destructive':
  //       return <XCircle className="h-6 w-6 text-destructive" />;
  //     case 'warning':
  //       return <AlertTriangle className="h-6 w-6 text-warning" />;
  //     case 'success':
  //       return <CheckCircle className="h-6 w-6 text-success" />;
  //     default:
  //       return <AlertCircle className="h-6 w-6 text-primary" />;
  //   }
  // };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center sm:text-left">
          <div className="flex items-center gap-3 mb-2">
            {/*{getIcon()}*/}
            <DialogTitle className={cn(
              "text-xl font-semibold", variantsStyles[payload?.variant || 'default'].title)}>
              {payload?.title || "Confirm Action"}
            </DialogTitle>
          </div>
          <DialogDescription className="text-base text-muted-foreground leading-relaxed">
            {payload?.description || "Are you sure you want to proceed?"}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-3 pt-4">
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={loading}
            className="w-full sm:w-auto order-2 sm:order-1"
          >
            {payload?.cancelLabel || "Cancel"}
          </Button>
          
          <Button 
            onClick={submit}
            disabled={loading}
            className={`w-full sm:w-auto order-1 sm:order-2 ${variantsStyles[payload?.variant || 'default'].button}`}
          >
            {payload?.confirmLabel || "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}