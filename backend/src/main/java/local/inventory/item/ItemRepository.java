package local.inventory.item;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;
@Repository
public class ItemRepository {
    private final JdbcTemplate jdbc;
    private static final String COLUMNS="item_id,name,category,quantity,location,memo";
    private static final RowMapper<Item> MAP=(r,n)->new Item(r.getLong("item_id"),r.getString("name"),r.getString("category"),r.getLong("quantity"),r.getString("location"),r.getString("memo"));
    public ItemRepository(JdbcTemplate jdbc){this.jdbc=jdbc;}
    public List<Item> list(String name,String category){
        return jdbc.query("SELECT "+COLUMNS+" FROM items WHERE (?='' OR LOCATE(?,name)>0) AND (?='' OR category=?) ORDER BY item_id DESC", MAP,name,name,category,category);
    }
    public Optional<Item> get(long id){
        return jdbc.query("SELECT "+COLUMNS+" FROM items WHERE item_id=?",MAP,id).stream().findFirst();
    }
    public long insert(ItemRequest x,long quantity){
        var key=new GeneratedKeyHolder();
        jdbc.update(c->{
            var s=c.prepareStatement("INSERT INTO items(name,category,quantity,location,memo) VALUES(?,?,?,?,?)",Statement.RETURN_GENERATED_KEYS);
            s.setString(1,x.name().strip());s.setString(2,x.category().strip());s.setLong(3,quantity);s.setString(4,x.location().strip());s.setString(5,x.memo());return s;
        },key);
        if(key.getKey()==null)throw new IllegalStateException("ID unavailable");
        return key.getKey().longValue();
    }
    public int update(long id,ItemRequest x,long quantity){
        return jdbc.update("UPDATE items SET name=?,category=?,quantity=?,location=?,memo=? WHERE item_id=?",x.name().strip(),x.category().strip(),quantity,x.location().strip(),x.memo(),id);
    }
    public int delete(long id){return jdbc.update("DELETE FROM items WHERE item_id=?",id);}
}
