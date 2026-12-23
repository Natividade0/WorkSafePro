package br.com.jmv.campo;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Non-exported. Android grants a single URI to the chosen camera or PDF receiver. */
public final class ShareProvider extends ContentProvider {
    @Override public boolean onCreate(){return true;}
    private File resolve(Uri uri){
        String name=uri.getLastPathSegment();
        if(uri.getPathSegments().size()!=1 || name==null ||
           !name.matches("([a-zA-Z0-9_-]+\\.pdf|[a-f0-9-]{36}\\.jpg)"))
            throw new IllegalArgumentException("Invalid file");
        return new File(new File(getContext().getCacheDir(),"share"),name);
    }
    @Override public String getType(Uri uri){
        return resolve(uri).getName().endsWith(".pdf")?"application/pdf":"image/jpeg";
    }
    @Override public ParcelFileDescriptor openFile(Uri uri,String mode) throws FileNotFoundException {
        File file=resolve(uri);
        if("r".equals(mode))return ParcelFileDescriptor.open(file,ParcelFileDescriptor.MODE_READ_ONLY);
        if(!file.getName().endsWith(".jpg") || !mode.matches("rwt?|wt?"))
            throw new FileNotFoundException("Read only");
        return ParcelFileDescriptor.open(file,ParcelFileDescriptor.parseMode(mode));
    }
    @Override public Cursor query(Uri uri,String[] projection,String where,String[] args,String sort){
        File f=resolve(uri);
        if(projection==null)projection=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor cursor=new MatrixCursor(projection);
        MatrixCursor.RowBuilder row=cursor.newRow();
        for(String col:projection){
            if(OpenableColumns.DISPLAY_NAME.equals(col))row.add(f.getName());
            else if(OpenableColumns.SIZE.equals(col))row.add(f.length());
            else row.add(null);
        }
        return cursor;
    }
    @Override public int delete(Uri uri,String where,String[] args){throw new UnsupportedOperationException();}
    @Override public Uri insert(Uri uri,ContentValues values){throw new UnsupportedOperationException();}
    @Override public int update(Uri uri,ContentValues values,String where,String[] args){throw new UnsupportedOperationException();}
}
