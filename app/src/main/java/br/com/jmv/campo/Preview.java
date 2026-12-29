package br.com.jmv.campo;

import android.app.Activity;
import android.app.Dialog;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.pdf.PdfRenderer;
import android.os.ParcelFileDescriptor;
import android.view.WindowManager;
import android.widget.*;
import java.io.File;
import java.io.IOException;

/** Render one page at a time. No third-party PDF viewer receives a copy. */
final class Preview {
    private int index;
    private boolean exported;
    private Bitmap currentBitmap;
    private final Dialog dialog;
    void dismiss(){dialog.dismiss();}
    private final PdfRenderer pdf;
    private final ImageView image;
    private final Button prev,next;
    private final TextView label;
    Preview(Activity context,File file,Runnable save,Runnable share) throws IOException {
        pdf=new PdfRenderer(ParcelFileDescriptor.open(file,ParcelFileDescriptor.MODE_READ_ONLY));
        dialog=new Dialog(context,android.R.style.Theme_Material_NoActionBar);
        dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        LinearLayout root=new LinearLayout(context);
        root.setOrientation(LinearLayout.VERTICAL);
        image=new ImageView(context);
        image.setScaleType(ImageView.ScaleType.FIT_CENTER);
        root.addView(image,new LinearLayout.LayoutParams(-1,0,1));
        LinearLayout bar=new LinearLayout(context);
        prev=new Button(context);next=new Button(context);label=new TextView(context);
        Button close=new Button(context);
        prev.setText("‹");next.setText("›");close.setText("Fechar");
        label.setGravity(android.view.Gravity.CENTER);
        bar.addView(prev);bar.addView(label,new LinearLayout.LayoutParams(0,-2,1));bar.addView(next);bar.addView(close);
        root.addView(bar);
        LinearLayout actions=new LinearLayout(context);
        Button saveButton=new Button(context),shareButton=new Button(context);
        saveButton.setText("Salvar PDF");shareButton.setText("Compartilhar");
        actions.addView(saveButton,new LinearLayout.LayoutParams(0,-2,1));
        actions.addView(shareButton,new LinearLayout.LayoutParams(0,-2,1));
        root.addView(actions);
        saveButton.setOnClickListener(v->{exported=true;save.run();});
        shareButton.setOnClickListener(v->{exported=true;share.run();});
        prev.setOnClickListener(v->{index--;render();});
        next.setOnClickListener(v->{index++;render();});
        close.setOnClickListener(v->dialog.dismiss());
        dialog.setContentView(root);
        dialog.setOnDismissListener(d->{
            image.setImageDrawable(null);if(currentBitmap!=null){currentBitmap.recycle();currentBitmap=null;}
            pdf.close();
            // The Android document picker/recipient may still be reading the file.
            // Exported temp files are removed by the app's timed cache cleanup.
            if(!exported)file.delete();
        });
        render();dialog.show();
    }
    private void render(){
        try(PdfRenderer.Page page=pdf.openPage(index)){
            Bitmap bitmap=Bitmap.createBitmap(1190,1684,Bitmap.Config.ARGB_8888);
            bitmap.eraseColor(Color.WHITE);
            page.render(bitmap,null,null,PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            image.setImageBitmap(bitmap);if(currentBitmap!=null)currentBitmap.recycle();currentBitmap=bitmap;
        }
        prev.setEnabled(index>0);next.setEnabled(index+1<pdf.getPageCount());
        label.setText((index+1)+" / "+pdf.getPageCount());
    }
}
