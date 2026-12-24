package ma.emsi.certiprep.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "vendors")
public class Vendor {

    /** Identifiant lisible utilisé dans les URL : microsoft, amazon... */
    @Id
    @Column(length = 50)
    private String id;

    @Column(nullable = false, length = 100)
    private String name;

    /** Sigle affiché dans la pastille de couleur : MS, AWS... */
    @Column(name = "short_name", length = 10)
    private String shortName;

    @Column(length = 20)
    private String color;

    @Column(length = 1000)
    private String description;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getShortName() { return shortName; }
    public void setShortName(String shortName) { this.shortName = shortName; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
