package br.com.sstpessoal;

import android.app.*;
import android.os.Bundle;
import android.content.SharedPreferences;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.drawable.RippleDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.widget.*;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

public final class MainActivity extends Activity {
    Store store;
    private Operations ops;
    private SharedPreferences prefs;
    long work;
    private boolean light;
    private LinearLayout root;
    LinearLayout content;
    private String page="home";
    private LocalDate routineDay=LocalDate.now();
    LocalDate agendaFilter;
    private final String[][] tasks={
        {"Início do expediente","Conferir as atividades previstas","Revisar pendências da obra","Preparar o DDS","Verificar documentação aplicável"},
        {"Durante o expediente","Realizar as inspeções previstas","Acompanhar serviços críticos","Registrar e comunicar irregularidades","Registrar orientações prestadas"},
        {"Encerramento","Verificar pendências e medidas corretivas","Atualizar o diário profissional","Organizar atividades do próximo expediente"}
    };
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        store=new Store(this);ops=new Operations(this);prefs=getSharedPreferences("settings",MODE_PRIVATE);
        work=prefs.getLong("work",0);light=prefs.getBoolean("light",false);
        if(state!=null){page=state.getString("page","home");try{routineDay=LocalDate.parse(state.getString("routineDay"));}catch(Exception ignored){}}
        render();
    }
    @Override protected void onSaveInstanceState(Bundle out){super.onSaveInstanceState(out);out.putString("page",page);out.putString("routineDay",routineDay.toString());}
    @Override protected void onDestroy(){store.close();super.onDestroy();}
    int dp(float v){return Math.round(v*getResources().getDisplayMetrics().density);}
    int bg(){return light?0xFFF5F6F8:Color.BLACK;}
    int surface(){return light?Color.WHITE:0xFF141618;}
    int line(){return light?0xFFE1E4E8:0xFF292D30;}
    int accent(){return light?0xFF805A00:gold();}
    int ink(){return light?0xFF151515:0xFFF5F5F5;}
    int muted(){return light?0xFF555A63:0xFFB3B3B3;}
    int gold(){return 0xFFFFC107;}
    GradientDrawable shape(int color,int radius){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));return d;}
    TextView text(String value,float size,int color,boolean bold){
        TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setTextColor(color);if(bold)t.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return t;
    }
    LinearLayout col(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.VERTICAL);return l;}
    void add(LinearLayout parent,View v,int margin){
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.bottomMargin=dp(margin);parent.addView(v,lp);
    }
    void section(String title){TextView t=text(title,19,ink(),true);t.setPadding(0,dp(8),0,0);add(content,t,12);}
    GradientDrawable outlined(int color,int radius,int stroke){
        GradientDrawable d=shape(color,radius);d.setStroke(dp(1),stroke);return d;
    }
    void clickable(View view,Drawable background,Runnable action,boolean bright){
        view.setBackground(new RippleDrawable(ColorStateList.valueOf(bright?0x26000000:light?0x14000000:0x22FFFFFF),background,shape(Color.WHITE,16)));
        view.setClickable(true);view.setFocusable(true);view.setOnClickListener(v->action.run());
    }
    private final class Glyph extends View {
        private final String kind;private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
        Glyph(String kind,int color){super(MainActivity.this);this.kind=kind;p.setColor(color);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(1.7f);p.setStrokeCap(Paint.Cap.ROUND);p.setStrokeJoin(Paint.Join.ROUND);setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);}
        private void poly(Canvas c,float... a){Path path=new Path();path.moveTo(a[0],a[1]);for(int i=2;i<a.length;i+=2)path.lineTo(a[i],a[i+1]);c.drawPath(path,p);}
        private void rect(Canvas c,float a,float b,float d,float e,float r){c.drawRoundRect(a,b,d,e,r,r,p);}
        @Override protected void onDraw(Canvas c){super.onDraw(c);float z=Math.min(getWidth(),getHeight())/24f;c.save();c.translate((getWidth()-24*z)/2,(getHeight()-24*z)/2);c.scale(z,z);
            switch(kind){
                case "shield":poly(c,12,2,21,6,21,12,18,18,12,22,6,18,3,12,3,6,12,2);poly(c,8,12,11,15,16,9);break;
                case "home":poly(c,3,11,12,3,21,11);poly(c,5,10,5,21,10,21,10,15,14,15,14,21,19,21,19,10);break;
                case "agenda":rect(c,3,5,21,21,2);poly(c,7,2,7,8);poly(c,17,2,17,8);poly(c,3,10,21,10);poly(c,7,15,9,17,13,13);break;
                case "works":rect(c,4,3,15,21,1);poly(c,15,9,21,9,21,21,15,21);for(int i=7;i<19;i+=4){poly(c,7,i,8,i);poly(c,11,i,12,i);}break;
                case "settings":c.drawCircle(12,12,7,p);c.drawCircle(12,12,2.5f,p);for(int i=0;i<8;i++){double a=i*Math.PI/4;poly(c,12+(float)Math.cos(a)*7,12+(float)Math.sin(a)*7,12+(float)Math.cos(a)*10,12+(float)Math.sin(a)*10);}break;
                case "routine":rect(c,5,4,20,22,2);rect(c,9,2,16,6,1);poly(c,8,11,10,13,13,9);poly(c,15,11,17,11);poly(c,8,17,10,19,13,15);poly(c,15,17,17,17);break;
                case "diario":rect(c,5,3,20,21,2);poly(c,8,3,8,21);poly(c,11,8,17,8);poly(c,11,12,17,12);poly(c,11,16,15,16);break;
                case "nota":poly(c,14,3,5,3,5,21,19,21,19,11);poly(c,11,14,12,10,19,3,22,6,15,13,11,14);break;
                case "field":c.drawArc(4,3,20,19,180,180,false,p);poly(c,3,12,21,12,21,15,3,15,3,12);poly(c,12,3,12,10);break;
                case "management":rect(c,3,7,21,21,2);poly(c,3,7,3,4,10,4,13,7);poly(c,8,14,11,17,16,12);break;
                case "academy":poly(c,2,8,12,3,22,8,12,13,2,8);poly(c,6,11,6,17,12,21,18,17,18,11);break;
                case "more":rect(c,3,3,10,10,1);rect(c,14,3,21,10,1);rect(c,3,14,10,21,1);rect(c,14,14,21,21,1);break;
                case "arrow":poly(c,9,6,15,12,9,18);break;
                case "back":poly(c,14,6,8,12,14,18);break;
                default:rect(c,4,4,20,20,3);poly(c,8,12,16,12);
            }c.restore();
        }
    }
    private Glyph glyph(String kind,int color){return new Glyph(kind,color);}
    LinearLayout horizontal(){LinearLayout l=new LinearLayout(this);l.setOrientation(LinearLayout.HORIZONTAL);l.setGravity(Gravity.CENTER_VERTICAL);return l;}
    private void iconBox(LinearLayout row,String kind,int fg,int background,int size){
        android.widget.FrameLayout box=new android.widget.FrameLayout(this);box.setBackground(shape(background,13));Glyph g=glyph(kind,fg);
        android.widget.FrameLayout.LayoutParams p=new android.widget.FrameLayout.LayoutParams(dp(23),dp(23),Gravity.CENTER);box.addView(g,p);
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(dp(size),dp(size));lp.rightMargin=dp(14);row.addView(box,lp);
    }
    void actionRow(String kind,String title,String desc,Runnable action,boolean primary){
        LinearLayout v=horizontal();v.setPadding(dp(14),dp(15),dp(14),dp(15));v.setMinimumHeight(dp(82));
        int fg=primary?Color.BLACK:ink(),secondary=primary?0xFF3D3000:muted();
        iconBox(v,kind,primary?Color.BLACK:accent(),primary?0x26000000:light?0xFFFFF2CD:0xFF29251A,46);
        LinearLayout words=col();add(words,text(title,16,fg,true),4);add(words,text(desc,13,secondary,false),0);
        v.addView(words,new LinearLayout.LayoutParams(0,-2,1));v.addView(glyph("arrow",secondary),new LinearLayout.LayoutParams(dp(22),dp(22)));
        clickable(v,primary?shape(gold(),19):outlined(surface(),19,line()),action,primary);add(content,v,9);
    }
    private void card(String title,String desc,Runnable action,boolean primary){actionRow(page.equals("works")?"works":page.equals("settings")?"settings":page,title,desc,action,primary);}
    Button button(String label,Runnable click){
        Button b=new Button(this);b.setText(label);b.setAllCaps(false);b.setTextColor(ink());b.setTextSize(15);b.setMinHeight(dp(52));b.setPadding(dp(16),dp(10),dp(16),dp(10));clickable(b,outlined(surface(),14,line()),click,false);return b;
    }
    String today(){return LocalDate.now().toString();}
    String dayLabel(LocalDate d){return d.format(DateTimeFormatter.ofPattern("dd/MM/yyyy"));}
    String workName(){for(Store.Work w:store.works())if(w.id()==work)return w.name();return null;}
    boolean needWork(){if(workName()!=null)return true;go("works");return false;}
    void go(String p){page=p;render();}
    void render(){
        getWindow().setStatusBarColor(bg());getWindow().setNavigationBarColor(bg());
        getWindow().getDecorView().setSystemUiVisibility(light?(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR):0);
        root=col();root.setBackgroundColor(bg());setContentView(root);
        LinearLayout header=horizontal();header.setPadding(dp(20),dp(12),dp(20),dp(10));
        if(!page.equals("home")){
            Glyph back=glyph("back",ink());back.setContentDescription("Voltar ao início");back.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_YES);
            clickable(back,shape(surface(),12),()->go("home"),false);LinearLayout.LayoutParams bp=new LinearLayout.LayoutParams(dp(48),dp(48));bp.rightMargin=dp(10);header.addView(back,bp);
        }else iconBox(header,"shield",Color.BLACK,gold(),46);
        LinearLayout brand=col();add(brand,text("SST ONE",23,ink(),true),2);
        TextView sub=text("INDUSTRIAL EDITION",10,muted(),true);sub.setLetterSpacing(.09f);add(brand,sub,0);
        header.addView(brand,new LinearLayout.LayoutParams(0,-2,1));add(root,header,0);
        View divider=new View(this);divider.setBackgroundColor(line());root.addView(divider,new LinearLayout.LayoutParams(-1,dp(1)));
        ScrollView sc=new ScrollView(this);sc.setFillViewport(true);sc.setClipToPadding(false);
        content=col();content.setPadding(dp(20),dp(18),dp(20),dp(24));content.setClipToPadding(false);
        android.widget.FrameLayout center=new android.widget.FrameLayout(this);
        int maxWidth=dp(680);int available=getResources().getDisplayMetrics().widthPixels;
        android.widget.FrameLayout.LayoutParams cp=new android.widget.FrameLayout.LayoutParams(Math.min(available,maxWidth),-2,Gravity.TOP|Gravity.CENTER_HORIZONTAL);center.addView(content,cp);sc.addView(center);
        root.addView(sc,new LinearLayout.LayoutParams(-1,0,1));
        switch(page){
            case "works": works();break;
            case "routine": routine();break;
            case "agenda": case "diario":case "nota":entries(page);break;
            case "settings":settings();break;
            case "field":case "management":case "academy":case "more":case "dds":case "inspection":case "issue":case "worker":case "aso":case "training":case "documents":case "history":case "norms":case "favorites":case "search": ops.render(page);break;
            default:home();
        }
        View bottomLine=new View(this);bottomLine.setBackgroundColor(line());root.addView(bottomLine,new LinearLayout.LayoutParams(-1,dp(1)));
        LinearLayout nav=horizontal();nav.setPadding(dp(8),dp(5),dp(8),dp(7));nav.setBackgroundColor(surface());
        String[] labels={"Início","Campo","Gestão","Academia","Mais"};String[] ids={"home","field","management","academy","more"};
        for(int i=0;i<labels.length;i++){
            final String id=ids[i];boolean active=page.equals(id)||(id.equals("home")&&page.equals("routine"))||(id.equals("field")&&(page.equals("inspection")||page.equals("dds")||page.equals("issue")))||(id.equals("management")&&(page.equals("worker")||page.equals("aso")||page.equals("training")||page.equals("history")))||(id.equals("academy")&&(page.equals("norms")||page.equals("favorites")))||(id.equals("more")&&(page.equals("works")||page.equals("settings")||page.equals("agenda")||page.equals("diario")||page.equals("nota")||page.equals("documents")));
            LinearLayout tab=col();tab.setGravity(Gravity.CENTER);tab.setMinimumHeight(dp(60));
            android.widget.FrameLayout pill=new android.widget.FrameLayout(this);pill.setBackground(shape(active?(light?0xFFFFE9A9:0xFF332B13):surface(),18));
            Glyph g=glyph(id,active?accent():muted());pill.addView(g,new android.widget.FrameLayout.LayoutParams(dp(23),dp(23),Gravity.CENTER));
            tab.addView(pill,new LinearLayout.LayoutParams(dp(54),dp(32)));
            TextView label=text(labels[i],12,active?accent():muted(),active);label.setGravity(Gravity.CENTER);tab.addView(label);
            tab.setContentDescription(labels[i]+(active?", selecionado":""));clickable(tab,shape(surface(),16),()->{if(id.equals("agenda")&&!needWork())return;go(id);},false);
            nav.addView(tab,new LinearLayout.LayoutParams(0,-2,1));
        }
        root.addView(nav);
    }
    private int routineCount(long w,String day){int count=0;for(int i=0;i<tasks.length;i++)for(int j=1;j<tasks[i].length;j++)if(store.checked(w,day,i+"-"+j))count++;return count;}
    private int routineTotal(){int count=0;for(String[] group:tasks)count+=group.length-1;return count;}
    private void home(){
        TextView eyebrow=text("PAINEL PROFISSIONAL",11,accent(),true);eyebrow.setLetterSpacing(.12f);add(content,eyebrow,7);
        add(content,text("Seu expediente.",31,ink(),true),5);
        add(content,text(LocalDate.now().format(DateTimeFormatter.ofPattern("EEEE, dd 'de' MMMM",new java.util.Locale("pt","BR"))),14,muted(),false),20);
        actionRow("academy","Pesquisar no SST ONE","Atividades, DDS e referências técnicas",()->go("search"),false);
        LinearLayout feature=col();feature.setPadding(dp(20),dp(19),dp(20),dp(18));
        LinearLayout top=horizontal();LinearLayout words=col();
        TextView kicker=text("OPERAÇÕES INDUSTRIAIS",10,0xFF5B4900,true);kicker.setLetterSpacing(.12f);add(words,kicker,8);
        add(words,text("Prevenir.\nProteger.",30,Color.BLACK,true),8);
        add(words,text("Conhecimento aplicado em campo.",14,0xFF403000,false),12);top.addView(words,new LinearLayout.LayoutParams(0,-2,1));
        top.addView(new IndustrialArt(),new LinearLayout.LayoutParams(dp(112),dp(140)));add(feature,top,0);
        TextView cta=text("Explorar atividades  →",14,gold(),true);cta.setGravity(Gravity.CENTER);cta.setPadding(dp(12),dp(12),dp(12),dp(12));cta.setBackground(shape(Color.BLACK,12));add(feature,cta,0);
        GradientDrawable fg=new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xFFFFD95C,0xFFF5C518});fg.setCornerRadius(dp(24));clickable(feature,fg,()->go("field"),true);add(content,feature,14);
        String name=workName();
        LinearLayout hero=col();hero.setPadding(dp(19),dp(18),dp(19),dp(18));
        LinearLayout head=horizontal();TextView label=text("OBRA ATIVA",11,accent(),true);label.setLetterSpacing(.10f);head.addView(label,new LinearLayout.LayoutParams(0,-2,1));head.addView(glyph("works",accent()),new LinearLayout.LayoutParams(dp(24),dp(24)));add(hero,head,10);
        add(hero,text(name==null?"Selecione sua obra":name,24,ink(),true),6);
        add(hero,text(name==null?"Cadastre um local para organizar seu expediente.":"Seus registros e atividades ficam vinculados a este local.",14,muted(),false),14);
        LinearLayout link=horizontal();link.addView(text(name==null?"Cadastrar obra":"Trocar obra",14,accent(),true),new LinearLayout.LayoutParams(0,-2,1));link.addView(glyph("arrow",accent()),new LinearLayout.LayoutParams(dp(20),dp(20)));add(hero,link,0);
        GradientDrawable warm=new GradientDrawable(GradientDrawable.Orientation.TL_BR,new int[]{0xFFFFD54F,0xFFF6B900});warm.setCornerRadius(dp(22));clickable(hero,outlined(surface(),19,line()),()->go("works"),false);add(content,hero,22);
        section("Meu expediente");
        int count=name==null?0:routineCount(work,today());int total=routineTotal();long pending=name==null?0:store.entries(work,"agenda").stream().filter(e->!e.done()).count();
        LinearLayout daily=col();daily.setPadding(dp(16),dp(16),dp(16),dp(16));
        LinearLayout r=horizontal();iconBox(r,"routine",accent(),light?0xFFFFF2CD:0xFF29251A,46);
        LinearLayout labels=col();add(labels,text("Rotina diária",17,ink(),true),4);add(labels,text(name==null?"Selecione uma obra para começar":count+" de "+total+" verificações concluídas",13,muted(),false),0);r.addView(labels,new LinearLayout.LayoutParams(0,-2,1));r.addView(glyph("arrow",muted()),new LinearLayout.LayoutParams(dp(22),dp(22)));add(daily,r,16);
        android.widget.ProgressBar progress=new android.widget.ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);progress.setMax(total);progress.setProgress(count);progress.setProgressTintList(ColorStateList.valueOf(gold()));progress.setProgressBackgroundTintList(ColorStateList.valueOf(line()));daily.addView(progress,new LinearLayout.LayoutParams(-1,dp(9)));
        clickable(daily,outlined(surface(),19,line()),()->{if(needWork()){routineDay=LocalDate.now();go("routine");}},false);add(content,daily,10);
        actionRow("agenda","Agenda",name==null?"Organize seus compromissos":pending+" compromisso(s) pendente(s)",()->{if(needWork())go("agenda");},false);
        section("Operações rápidas");
        actionRow("routine","Inspeções de segurança","Checklists por atividade e histórico",()->go("inspection"),false);
        actionRow("field","DDS Industrial","Biblioteca e registro de apresentações",()->go("dds"),false);
        actionRow("management","Não conformidades","Evidências e acompanhamento",()->go("issue"),false);
        section("Registros de campo");
        actionRow("diario","Diário profissional","Acompanhe o histórico de atividades",()->{if(needWork())go("diario");},false);
        actionRow("nota","Anotações rápidas","Registre observações do expediente",()->{if(needWork())go("nota");},false);
        section("Aprendizado integrado");
        actionRow("academy","Academia SST","Trilhas, estudos de caso e normas",()->go("academy"),false);
        add(content,text("Versão em desenvolvimento • uso pessoal",12,muted(),false),0);
    }
    private void works(){
        section("Minhas obras");
        add(content,button("+ Cadastrar obra",()->{
            EditText e=new EditText(new android.view.ContextThemeWrapper(this,light?android.R.style.Theme_Material_Light:android.R.style.Theme_Material));e.setSingleLine(true);e.setHint("Nome ou identificação da obra");
            AlertDialog d=new AlertDialog.Builder(this,light?android.R.style.Theme_Material_Light_Dialog_Alert:android.R.style.Theme_Material_Dialog_Alert).setTitle("Nova obra").setView(e).setNegativeButton("Cancelar",null).setPositiveButton("Salvar",null).create();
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
        section(titleFor(kind));
        if(kind.equals("agenda"))agendaCalendar();
        add(content,button("+ Novo registro",()->edit(kind,null)),12);
        if(kind.equals("diario")||kind.equals("agenda"))ops.integrated(kind);
        List<Store.Entry> list=store.entries(work,kind);
        if(kind.equals("agenda")&&agendaFilter!=null)list.removeIf(e->!e.day().equals(agendaFilter.toString()));
        if(list.isEmpty())add(content,text("Nenhum registro nesta obra. Use o botão acima para começar.",15,muted(),false),8);
        for(Store.Entry e:list){
            String desc=dayLabel(LocalDate.parse(e.day()))+(kind.equals("agenda")?(e.done()?" • Concluído":" • Pendente"):"");
            if(!e.body().isEmpty())desc+="\n"+e.body();
            card(e.title(),desc,()->edit(kind,e),false);
        }
    }
    private void agendaCalendar(){
        LocalDate anchor=agendaFilter==null?LocalDate.now():agendaFilter;
        LocalDate monday=anchor.minusDays(anchor.getDayOfWeek().getValue()-1);
        LinearLayout bar=horizontal();
        Button prev=button("‹",()->{agendaFilter=anchor.minusWeeks(1);render();});Button next=button("›",()->{agendaFilter=anchor.plusWeeks(1);render();});
        bar.addView(prev,new LinearLayout.LayoutParams(dp(48),dp(48)));
        TextView month=text(anchor.format(DateTimeFormatter.ofPattern("MMMM yyyy",new java.util.Locale("pt","BR"))),17,ink(),true);month.setGravity(Gravity.CENTER);bar.addView(month,new LinearLayout.LayoutParams(0,dp(48),1));bar.addView(next,new LinearLayout.LayoutParams(dp(48),dp(48)));add(content,bar,6);
        LinearLayout week=horizontal();String[] weekdays={"S","T","Q","Q","S","S","D"};
        for(int i=0;i<7;i++){LocalDate day=monday.plusDays(i);boolean selected=agendaFilter!=null&&day.equals(agendaFilter);LinearLayout cell=col();cell.setGravity(Gravity.CENTER);cell.setPadding(0,dp(8),0,dp(8));
            TextView label=text(weekdays[i],11,selected?Color.BLACK:muted(),false);label.setGravity(Gravity.CENTER);add(cell,label,4);
            TextView num=text(""+day.getDayOfMonth(),17,selected?Color.BLACK:ink(),true);num.setGravity(Gravity.CENTER);add(cell,num,0);
            clickable(cell,shape(selected?gold():surface(),12),()->{agendaFilter=day;render();},selected);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(64),1);lp.rightMargin=dp(3);week.addView(cell,lp);
        }add(content,week,8);
        add(content,button("Selecionar data no calendário",()->new DatePickerDialog(this,(v,y,m,d)->{agendaFilter=LocalDate.of(y,m+1,d);render();},anchor.getYear(),anchor.getMonthValue()-1,anchor.getDayOfMonth()).show()),5);
        add(content,button(agendaFilter==null?"Exibindo todos os dias":"Ver todos os dias",()->{agendaFilter=null;render();}),10);
    }
    private void edit(String kind,Store.Entry e){
        long selected=work;
        LinearLayout form=col();form.setPadding(dp(20),dp(8),dp(20),0);
        EditText t=new EditText(new android.view.ContextThemeWrapper(this,light?android.R.style.Theme_Material_Light:android.R.style.Theme_Material));t.setHint("Título");t.setSingleLine(true);EditText b=new EditText(new android.view.ContextThemeWrapper(this,light?android.R.style.Theme_Material_Light:android.R.style.Theme_Material));b.setHint("Descrição / observações");b.setMinLines(3);b.setGravity(Gravity.TOP);
        LocalDate[] date={e==null?(kind.equals("agenda")&&agendaFilter!=null?agendaFilter:LocalDate.now()):LocalDate.parse(e.day())};
        Button db=new Button(this);db.setText(dayLabel(date[0]));db.setOnClickListener(v->new DatePickerDialog(this,(p,y,m,d)->{date[0]=LocalDate.of(y,m+1,d);db.setText(dayLabel(date[0]));},date[0].getYear(),date[0].getMonthValue()-1,date[0].getDayOfMonth()).show());
        CheckBox done=new CheckBox(this);done.setText("Concluído");
        if(e!=null){t.setText(e.title());b.setText(e.body());done.setChecked(e.done());}
        add(form,t,6);add(form,b,6);add(form,db,6);if(kind.equals("agenda"))add(form,done,6);
        ScrollView scroll=new ScrollView(this);scroll.addView(form);
        AlertDialog.Builder builder=new AlertDialog.Builder(this,light?android.R.style.Theme_Material_Light_Dialog_Alert:android.R.style.Theme_Material_Dialog_Alert).setTitle(e==null?"Novo registro":"Editar registro").setView(scroll).setNegativeButton("Cancelar",null).setPositiveButton("Salvar",null);
        if(e!=null)builder.setNeutralButton("Excluir",(dialog,n)->new AlertDialog.Builder(this,light?android.R.style.Theme_Material_Light_Dialog_Alert:android.R.style.Theme_Material_Dialog_Alert).setMessage("Excluir este registro definitivamente?").setNegativeButton("Cancelar",null).setPositiveButton("Excluir",(a,z)->{store.deleteEntry(selected,e.id());render();}).show());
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
    private final class IndustrialArt extends View {
        private final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
        IndustrialArt(){super(MainActivity.this);setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);}
        @Override protected void onDraw(Canvas c){super.onDraw(c);float z=Math.min(getWidth()/112f,getHeight()/140f);c.save();c.scale(z,z);
            p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(1);p.setColor(0x33342B00);for(int i=0;i<112;i+=16)c.drawLine(i,0,i,140,p);for(int i=0;i<140;i+=16)c.drawLine(0,i,112,i,p);c.drawCircle(56,69,50,p);c.drawCircle(56,69,39,p);
            p.setStyle(Paint.Style.FILL);p.setColor(0xFF111111);Path h=new Path();h.moveTo(11,73);h.lineTo(11,62);h.quadTo(12,29,44,22);h.lineTo(44,12);h.lineTo(66,12);h.lineTo(66,22);h.quadTo(99,29,100,62);h.lineTo(100,73);h.close();c.drawPath(h,p);c.drawRoundRect(4,70,108,83,4,4,p);
            p.setColor(0xFFF5C518);p.setStrokeWidth(3);c.drawLine(44,22,44,53,p);c.drawLine(66,22,66,53,p);p.setColor(0xFF111111);Path sh=new Path();sh.moveTo(56,89);sh.lineTo(77,97);sh.lineTo(77,112);sh.quadTo(76,125,56,136);sh.quadTo(36,125,35,112);sh.lineTo(35,97);sh.close();c.drawPath(sh,p);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(4);p.setStrokeCap(Paint.Cap.ROUND);p.setColor(0xFFF5C518);Path check=new Path();check.moveTo(46,110);check.lineTo(53,117);check.lineTo(67,103);c.drawPath(check,p);c.restore();}
    }
    @Override protected void onActivityResult(int request,int result,android.content.Intent data){super.onActivityResult(request,result,data);if(ops!=null)ops.result(request,result,data);}
    @Override public void onBackPressed(){if(!page.equals("home"))go("home");else super.onBackPressed();}
}
