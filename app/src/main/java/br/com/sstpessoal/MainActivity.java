package br.com.sstpessoal;

import android.app.*;
import android.os.Bundle;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.widget.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

public final class MainActivity extends Activity {
    private Store store;
    private SharedPreferences prefs;
    private long work;
    private boolean light;
    private LinearLayout root,content;
    private String page="home";
    private LocalDate routineDay=LocalDate.now();
    private final String[][] tasks={
        {"Início do expediente","Conferir as atividades previstas","Revisar pendências da obra","Preparar o DDS","Verificar documentação aplicável"},
        {"Durante o expediente","Realizar as inspeções previstas","Acompanhar serviços críticos","Registrar e comunicar irregularidades","Registrar orientações prestadas"},
        {"Encerramento","Verificar pendências e medidas corretivas","Atualizar o diário profissional","Organizar atividades do próximo expediente"}
    };
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        store=new Store(this);prefs=getSharedPreferences("settings",MODE_PRIVATE);
        work=prefs.getLong("work",0);light=prefs.getBoolean("light",false);
        if(state!=null){page=state.getString("page","home");try{routineDay=LocalDate.parse(state.getString("routineDay"));}catch(Exception ignored){}}
        render();
    }
    @Override protected void onSaveInstanceState(Bundle out){super.onSaveInstanceState(out);out.putString("page",page);out.putString("routineDay",routineDay.toString());}
    @Override protected void onDestroy(){store.close();super.onDestroy();}
    private int dp(float v){return Math.round(v*getResources().getDisplayMetrics().density);}
    private int bg(){return light?0xFFF5F6F8:Color.BLACK;}
    private int surface(){return light?Color.WHITE:0xFF171717;}
    private int ink(){return light?0xFF151515:0xFFF5F5F5;}
    private int muted(){return light?0xFF555A63:0xFFB3B3B3;}
    private int gold(){return 0xFFFFC107;}
    private GradientDrawable shape(int color,int radius){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));return d;}
    private TextView text(String value,float size,int color,boolean bold){
        TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setTextColor(color);if(bold)t.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return t;
    }
    private LinearLayout col(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.VERTICAL);return l;}
    private void add(LinearLayout parent,View v,int margin){
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.bottomMargin=dp(margin);parent.addView(v,lp);
    }
    private void section(String title){add(content,text(title,19,ink(),true),10);}
    private void card(String title,String desc,Runnable action,boolean primary){
        LinearLayout v=col();v.setPadding(dp(18),dp(16),dp(18),dp(16));v.setMinimumHeight(dp(70));v.setBackground(shape(primary?gold():surface(),16));
        add(v,text(title,17,primary?Color.BLACK:ink(),true),6);
        add(v,text(desc,14,primary?0xFF302500:muted(),false),0);
        v.setClickable(true);v.setFocusable(true);v.setOnClickListener(x->action.run());add(content,v,10);
    }
    private Button button(String label,Runnable click){Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setTextColor(ink());b.setMinHeight(dp(48));b.setBackgroundTintList(ColorStateList.valueOf(surface()));b.setOnClickListener(v->click.run());return b;}
    private String today(){return LocalDate.now().toString();}
    private String dayLabel(LocalDate d){return d.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));}
    private String workName(){for(Store.Work w:store.works())if(w.id()==work)return w.name();return null;}
    private boolean needWork(){if(workName()!=null)return true;go("works");return false;}
    private void go(String p){page=p;render();}
    private void render(){
        getWindow().setStatusBarColor(bg());getWindow().setNavigationBarColor(bg());
        getWindow().getDecorView().setSystemUiVisibility(light?(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR):0);
        root=col();root.setBackgroundColor(bg());setContentView(root);
        LinearLayout header=col();header.setPadding(dp(20),dp(16),dp(20),dp(10));
        add(header,text("SST  /  PESSOAL",15,light?0xFF805A00:gold(),true),4);
        add(header,text(workName()==null?"Ambiente pessoal":workName(),14,muted(),false),0);add(root,header,0);
        ScrollView sc=new ScrollView(this);sc.setFillViewport(true);
        content=col();content.setPadding(dp(18),dp(12),dp(18),dp(24));sc.addView(content);
        root.addView(sc,new LinearLayout.LayoutParams(-1,0,1));
        switch(page){
            case "works": works();break;
            case "routine": routine();break;
            case "agenda": case "diario":case "nota":entries(page);break;
            case "settings":settings();break;
            default:home();
        }
        LinearLayout nav=new LinearLayout(this);nav.setBackgroundColor(surface());
        String[] labels={"Início","Agenda","Obras","Ajustes"};String[] ids={"home","agenda","works","settings"};
        for(int i=0;i<labels.length;i++){final String id=ids[i];Button b=button(labels[i],()->{if(id.equals("agenda")&&!needWork())return;go(id);});b.setTextSize(12);b.setTextColor(page.equals(id)?(light?0xFF805A00:gold()):ink());nav.addView(b,new LinearLayout.LayoutParams(0,dp(56),1));}
        root.addView(nav);
    }
    private void home(){
        add(content,text("Seu trabalho, organizado.",26,ink(),true),6);
        add(content,text(dayLabel(LocalDate.now())+"  •  Ambiente offline",14,muted(),false),18);
        card(workName()==null?"Cadastrar sua primeira obra":"Obra ativa: "+workName(),"Selecionar ou cadastrar local de trabalho",()->go("works"),true);
        section("Rotina profissional");
        card("Rotina diária","Verificações do início, durante e encerramento",()->{if(needWork())go("routine");},false);
        card("Agenda","Organize tarefas e compromissos pessoais",()->{if(needWork())go("agenda");},false);
        section("Registros");
        card("Diário profissional","Histórico de atividades por obra",()->{if(needWork())go("diario");},false);
        card("Anotações rápidas","Registre informações em texto",()->{if(needWork())go("nota");},false);
        add(content,text("Versão de desenvolvimento 0.1.0 — ainda não destinada ao uso profissional final.",13,muted(),false),0);
    }
    private void works(){
        section("Minhas obras");
        add(content,button("+ Cadastrar obra",()->{
            EditText e=new EditText(this);e.setSingleLine(true);e.setHint("Nome ou identificação da obra");
            AlertDialog d=new AlertDialog.Builder(this).setTitle("Nova obra").setView(e).setNegativeButton("Cancelar",null).setPositiveButton("Salvar",null).create();
            d.setOnShowListener(x->d.getButton(-1).setOnClickListener(v->{
                String n=e.getText().toString().trim();if(n.isEmpty()){e.setError("Informe o nome");return;}
                try{work=store.addWork(n);prefs.edit().putLong("work",work).apply();d.dismiss();go("works");}catch(android.database.sqlite.SQLiteConstraintException ex){e.setError("Já existe uma obra com esse nome");}
            }));d.show();
        }),12);
        List<Store.Work> list=store.works();
        if(list.isEmpty())add(content,text("Nenhuma obra cadastrada.",15,muted(),false),8);
        for(Store.Work w:list)card(w.name(),w.id()==work?"Obra selecionada":"Toque para selecionar",()->{work=w.id();prefs.edit().putLong("work",work).apply();go("home");},w.id()==work);
    }
    private void routine(){
        if(workName()==null){go("works");return;}
        section("Rotina diária");
        add(content,button("Data: "+dayLabel(routineDay),()->{
            new DatePickerDialog(this,(v,y,m,d)->{routineDay=LocalDate.of(y,m+1,d);render();},routineDay.getYear(),routineDay.getMonthValue()-1,routineDay.getDayOfMonth()).show();
        }),8);
        String day=routineDay.toString();long w=work;
        TextView progress=text("",16,ink(),true);add(content,progress,12);updateProgress(progress,w,day);
        for(int i=0;i<tasks.length;i++){
            section(tasks[i][0]);
            LinearLayout panel=col();panel.setPadding(dp(12),dp(8),dp(12),dp(8));panel.setBackground(shape(surface(),14));
            for(int j=1;j<tasks[i].length;j++){
                String key=i+"-"+j;CheckBox cb=new CheckBox(this);cb.setText(tasks[i][j]);cb.setTextColor(ink());cb.setTextSize(15);cb.setMinHeight(dp(48));
                cb.setButtonTintList(new ColorStateList(new int[][]{new int[]{android.R.attr.state_checked},new int[]{}},new int[]{light?0xFF805A00:gold(),muted()}));
                cb.setChecked(store.checked(w,day,key));cb.setOnCheckedChangeListener((b,on)->{store.setChecked(w,day,key,on);updateProgress(progress,w,day);});add(panel,cb,2);
            }add(content,panel,12);
        }
        add(content,text("O checklist é pessoal e não substitui inspeções, autorização ou procedimentos da empresa.",13,muted(),false),0);
    }
    private void updateProgress(TextView v,long w,String day){int n=0,total=0;for(int i=0;i<tasks.length;i++)for(int j=1;j<tasks[i].length;j++){total++;if(store.checked(w,day,i+"-"+j))n++;}v.setText(n+" de "+total+" itens concluídos");}
    private String titleFor(String kind){return kind.equals("agenda")?"Agenda":kind.equals("diario")?"Diário profissional":"Anotações";}
    private void entries(String kind){
        if(workName()==null){go("works");return;}
        section(titleFor(kind));add(content,button("+ Novo registro",()->edit(kind,null)),12);
        List<Store.Entry> list=store.entries(work,kind);
        if(list.isEmpty())add(content,text("Nenhum registro nesta obra. Use o botão acima para começar.",15,muted(),false),8);
        for(Store.Entry e:list){
            String desc=dayLabel(LocalDate.parse(e.day()))+(kind.equals("agenda")?(e.done()?" • Concluído":" • Pendente"):"");
            if(!e.body().isEmpty())desc+="\n"+e.body();
            card(e.title(),desc,()->edit(kind,e),false);
        }
    }
    private void edit(String kind,Store.Entry e){
        long selected=work;
        LinearLayout form=col();form.setPadding(dp(20),dp(8),dp(20),0);
        EditText t=new EditText(this);t.setHint("Título");t.setSingleLine(true);EditText b=new EditText(this);b.setHint("Descrição / observações");b.setMinLines(3);b.setGravity(Gravity.TOP);
        LocalDate[] date={e==null?LocalDate.now():LocalDate.parse(e.day())};
        Button db=new Button(this);db.setText(dayLabel(date[0]));db.setOnClickListener(v->new DatePickerDialog(this,(p,y,m,d)->{date[0]=LocalDate.of(y,m+1,d);db.setText(dayLabel(date[0]));},date[0].getYear(),date[0].getMonthValue()-1,date[0].getDayOfMonth()).show());
        CheckBox done=new CheckBox(this);done.setText("Concluído");
        if(e!=null){t.setText(e.title());b.setText(e.body());done.setChecked(e.done());}
        add(form,t,6);add(form,b,6);add(form,db,6);if(kind.equals("agenda"))add(form,done,6);
        ScrollView scroll=new ScrollView(this);scroll.addView(form);
        AlertDialog.Builder builder=new AlertDialog.Builder(this).setTitle(e==null?"Novo registro":"Editar registro").setView(scroll).setNegativeButton("Cancelar",null).setPositiveButton("Salvar",null);
        if(e!=null)builder.setNeutralButton("Excluir",(dialog,n)->new AlertDialog.Builder(this).setMessage("Excluir este registro definitivamente?").setNegativeButton("Cancelar",null).setPositiveButton("Excluir",(a,z)->{store.deleteEntry(selected,e.id());render();}).show());
        AlertDialog d=builder.create();
        d.setOnShowListener(x->d.getButton(-1).setOnClickListener(v->{
            String title=t.getText().toString().trim();if(title.isEmpty()){t.setError("Informe um título");return;}
            store.saveEntry(e==null?0:e.id(),selected,kind,date[0].toString(),title,b.getText().toString(),done.isChecked());d.dismiss();render();
        }));d.show();
    }
    private void settings(){
        section("Ajustes");card(light?"Tema claro":"Tema AMOLED","Alternar aparência",()->{light=!light;prefs.edit().putBoolean("light",light).apply();render();},false);
        add(content,text("Os registros ficam no armazenamento privado do aplicativo. Backup e bloqueio biométrico ainda não implementados nesta versão. Não armazene dados corporativos ou sensíveis.",15,muted(),false),12);
    }
    @Override public void onBackPressed(){if(!page.equals("home"))go("home");else super.onBackPressed();}
}
