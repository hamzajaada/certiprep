package ma.emsi.certiprep.repository;

import ma.emsi.certiprep.entity.Vendor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VendorRepository extends JpaRepository<Vendor, String> {
}
